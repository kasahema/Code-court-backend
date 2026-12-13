import { spawn } from 'node:child_process';
import {
  mkdtemp,
  writeFile,
  rm,
  chmod,
} from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import os from 'node:os';
import path from 'node:path';

const LANGUAGE_CONFIG = {
  python: {
    image: 'python:3.12-slim',
    filename: 'main.py',
    compileCommand: null,
    runCommand: [
      'python',
      '-B',
      '/workspace/main.py',
    ],
  },

  java: {
    image: 'eclipse-temurin:21-jdk',
    filename: 'Main.java',

    compileCommand: [
      'sh',
      '-c',
      'mkdir -m 755 /compiled/classes && javac -J-Xmx128m -J-XX:ActiveProcessorCount=1 -proc:none -d /compiled/classes /workspace/Main.java',
    ],

    runCommand: [
      'java',
      '-Xmx64m',
      '-XX:ActiveProcessorCount=1',
      '-cp',
      '/compiled/classes',
      'Main',
    ],
  },
};

const CONTAINER_TIMEOUT_MS = 30000;
const COMPILATION_TIMEOUT_MS = 30000;
const EXECUTION_TIMEOUT_MS = 5000;
const CLEANUP_TIMEOUT_MS = 30000;
const MAX_OUTPUT_BYTES = 256 * 1024;

// Execute a Docker CLI command.
const runProcess = ({
  args,
  input = '',
  timeoutMs,
}) => {
  return new Promise((resolve, reject) => {
    const docker = spawn('docker', args, {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    const stdoutChunks = [];
    const stderrChunks = [];

    let outputSize = 0;
    let timedOut = false;
    let outputLimitExceeded = false;
    let settled = false;

    const finish = (result) => {
      if (settled) return;

      settled = true;
      clearTimeout(timeout);
      resolve(result);
    };

    const timeout = setTimeout(() => {
      timedOut = true;
      docker.kill('SIGKILL');
    }, timeoutMs);

    const collectOutput = (target, chunk) => {
      if (outputLimitExceeded) return;

      outputSize += chunk.length;

      if (outputSize > MAX_OUTPUT_BYTES) {
        outputLimitExceeded = true;
        docker.kill('SIGKILL');
        return;
      }

      target.push(chunk);
    };

    docker.stdout.on('data', (chunk) => {
      collectOutput(stdoutChunks, chunk);
    });

    docker.stderr.on('data', (chunk) => {
      collectOutput(stderrChunks, chunk);
    });

    docker.on('error', (error) => {
      if (settled) return;

      settled = true;
      clearTimeout(timeout);
      reject(error);
    });

    docker.on('close', (exitCode) => {
      finish({
        stdout: Buffer.concat(stdoutChunks).toString('utf8'),
        stderr: Buffer.concat(stderrChunks).toString('utf8'),
        exitCode,
        timedOut,
        outputLimitExceeded,
      });
    });

    docker.stdin.on('error', () => {});

    docker.stdin.end(input);
  });
};

// Create and start one container per submission.
const startContainer = async ({
  containerName,
  workspace,
  config,
}) => {
  const dockerArgs = [
    'run',
    '--detach',
    '--name',
    containerName,

    '--label',
    'codecourt.execution=true',

    '--init',
    '--pull=never',
    '--network=none',

    '--memory=256m',
    '--memory-swap=256m',
    '--cpus=1',
    '--pids-limit=128',

    '--ulimit=nofile=64:64',
    '--ulimit=fsize=1048576:1048576',

    '--read-only',

    '--tmpfs',
    '/tmp:rw,noexec,nosuid,nodev,size=32m,mode=1777',

    '--tmpfs',
    '/compiled:rw,noexec,nosuid,nodev,size=32m,mode=1777',

    '--cap-drop=ALL',
    '--security-opt=no-new-privileges',

    '--user=1002:1002',

    '--mount',
    `type=bind,source=${workspace},target=/workspace,readonly`,

    '--workdir=/workspace',

    config.image,

    'sleep',
    'infinity',
  ];

  const result = await runProcess({
    args: dockerArgs,
    timeoutMs: CONTAINER_TIMEOUT_MS,
  });

  if (
    result.timedOut ||
    result.outputLimitExceeded ||
    result.exitCode !== 0
  ) {
    console.error('Container startup failed:', result.stderr);

    throw new Error('Failed to start execution container');
  }
};

// Compile source code once.
// Python does not require this compilation stage.
const compileSourceCode = async ({
  containerName,
  config,
}) => {
  if (!config.compileCommand) {
    return null;
  }

  return runProcess({
    args: [
      'exec',
      '--user=1001:1001',
      containerName,
      ...config.compileCommand,
    ],
    timeoutMs: COMPILATION_TIMEOUT_MS,
  });
};

// Execute one test case inside the existing container.
const executeInContainer = async ({
  containerName,
  config,
  input,
}) => {
  const result = await runProcess({
    args: [
      'exec',
      '--interactive',
      '--user=1000:1000',
      containerName,
      ...config.runCommand,
    ],
    input: input ?? '',
    timeoutMs: EXECUTION_TIMEOUT_MS,
  });

  if (result.outputLimitExceeded) {
    return {
      status: 'output_limit_exceeded',
      output: '',
      error: 'Program output exceeded the allowed limit',
    };
  }

  if (result.timedOut) {
    return {
      status: 'time_limit_exceeded',
      output: result.stdout,
      error: null,
    };
  }

  if (result.exitCode !== 0) {
    return {
      status: 'runtime_error',
      output: result.stdout,
      error: result.stderr,
    };
  }

  return {
    status: 'completed',
    output: result.stdout,
    error: null,
  };
};

// Destroy the container and its running processes.
const removeContainer = async (containerName) => {
  const result = await runProcess({
    args: [
      'rm',
      '-f',
      containerName,
    ],
    timeoutMs: CLEANUP_TIMEOUT_MS,
  });

  if (
    result.timedOut ||
    result.outputLimitExceeded ||
    (
      result.exitCode !== 0 &&
      !result.stderr.includes('No such container')
    )
  ) {
    console.error('Container cleanup failed:', {
      containerName,
      error: result.stderr,
    });

    throw new Error('Failed to remove execution container');
  }
};

// Execute multiple test cases using a single container.
export const executeTestCases = async ({
  language,
  sourceCode,
  testCases,
}) => {
  const config = LANGUAGE_CONFIG[language];

  if (!Object.hasOwn(LANGUAGE_CONFIG, language)) {
    throw new Error('Unsupported programming language');
  }

  if (!Array.isArray(testCases)) {
    throw new Error('Invalid test cases');
  }

  if (!testCases.length) {
    return [];
  }

  const startTime = Date.now();

  const workspace = await mkdtemp(
    path.join(os.tmpdir(), 'codecourt-'),
  );

  const containerName = `codecourt-${randomUUID()}`;

  try {
    await chmod(workspace, 0o755);

    await writeFile(
      path.join(workspace, config.filename),
      sourceCode,
      {
        mode: 0o444,
      },
    );

    // Step 1: Start container once.
    const containerStartTime = Date.now();

    await startContainer({
      containerName,
      workspace,
      config,
    });

    console.log('Container startup time:', {
      containerName,
      durationMs: Date.now() - containerStartTime,
    });

    // Step 2: Compile Java once.
    const compilationStartTime = Date.now();

    const compilation = await compileSourceCode({
      containerName,
      config,
    });

    if (compilation) {
      console.log('Compilation time:', {
        containerName,
        durationMs: Date.now() - compilationStartTime,
      });

      if (
        compilation.timedOut ||
        compilation.outputLimitExceeded ||
        compilation.exitCode !== 0
      ) {
        let error = compilation.stderr || 'Compilation failed';

        if (compilation.timedOut) {
          error = 'Compilation time limit exceeded';
        } else if (compilation.outputLimitExceeded) {
          error = 'Compilation output limit exceeded';
        }

        return testCases.map(() => ({
          status: 'runtime_error',
          output: '',
          error,
        }));
      }
    }

    // Step 3: Execute all test cases sequentially.
    const results = [];
    let stopped = false;

    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];

      if (stopped) {
        results.push({
          status: 'not_run',
          output: '',
          error: null,
        });

        continue;
      }

      const executionStartTime = Date.now();

      const execution = await executeInContainer({
        containerName,
        config,
        input: testCase.input,
      });

      results.push(execution);

      console.log('Test case execution:', {
        containerName,
        testCase: i + 1,
        status: execution.status,
        durationMs: Date.now() - executionStartTime,
      });

      // Do not reuse the container after a timeout
      // or output limit violation.
      if (
        execution.status === 'time_limit_exceeded' ||
        execution.status === 'output_limit_exceeded'
      ) {
        stopped = true;
      }
    }

    return results;
  } finally {
    // Step 4: Always attempt container and workspace cleanup.
    try {
      await removeContainer(containerName);
    } finally {
      await rm(workspace, {
        recursive: true,
        force: true,
      });

      console.log('Total execution time:', {
        containerName,
        language,
        totalTestCases: testCases.length,
        durationMs: Date.now() - startTime,
      });
    }
  }
};

// Backward compatibility for single-input execution.
export const executeSourceCode = async ({
  language,
  sourceCode,
  input,
}) => {
  const results = await executeTestCases({
    language,
    sourceCode,
    testCases: [
      {
        input: input ?? '',
      },
    ],
  });

  return results[0];
};
