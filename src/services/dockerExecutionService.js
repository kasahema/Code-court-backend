import logger from '../utils/logger.js';
import { config as appConfig } from '../../config/config.js';
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, rm, chmod } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import os from 'node:os';
import path from 'node:path';

const LANGUAGE_CONFIG = {
  python: {
    image: 'python:3.12-slim',
    filename: 'main.py',
    compileCommand: null,
    runCommand: ['python', '-B', '/workspace/main.py'],
    localCompileCommand: null,
    localRunCommand: ({ sourcePath }) => ({
      command: 'python3',
      args: ['-B', sourcePath],
    }),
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

    localCompileCommand: ({ sourcePath, compiledDir }) => ({
      command: 'javac',
      args: [
        '-J-Xmx128m',
        '-J-XX:ActiveProcessorCount=1',
        '-proc:none',
        '-d',
        compiledDir,
        sourcePath,
      ],
    }),

    localRunCommand: ({ compiledDir }) => ({
      command: 'java',
      args: [
        '-Xmx64m',
        '-XX:ActiveProcessorCount=1',
        '-cp',
        compiledDir,
        'Main',
      ],
    }),
  },
};

const CONTAINER_TIMEOUT_MS = 30000;
const COMPILATION_TIMEOUT_MS = 30000;
const EXECUTION_TIMEOUT_MS = 5000;
const CLEANUP_TIMEOUT_MS = 30000;
const MAX_OUTPUT_BYTES = 256 * 1024;

const SAFE_PATH =
  process.env.JAVA_HOME
    ? `${process.env.JAVA_HOME}/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin`
    : '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin';

const killProcessTree = (child) => {
  try {
    if (child.pid) {
      process.kill(-child.pid, 'SIGKILL');
      return;
    }
  } catch {
    // Fallback to direct kill if process group is not available
  }

  try {
    child.kill('SIGKILL');
  } catch {
    // Process already exited
  }
};

const spawnBoundedProcess = ({
  command,
  args,
  input = '',
  timeoutMs,
  cwd,
  env,
  uid,
  gid,
  detached = false,
}) => {
  return new Promise((resolve, reject) => {
    const spawnOptions = {
      stdio: ['pipe', 'pipe', 'pipe'],
      detached,
    };

    if (cwd) spawnOptions.cwd = cwd;
    if (env) spawnOptions.env = env;
    if (uid !== null && uid !== undefined && process.getuid?.() === 0) {
      spawnOptions.uid = uid;
    }
    if (gid !== null && gid !== undefined && process.getuid?.() === 0) {
      spawnOptions.gid = gid;
    }

    const child = spawn(command, args, spawnOptions);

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
      killProcessTree(child);
    }, timeoutMs);

    const collectOutput = (target, chunk) => {
      if (outputLimitExceeded) return;

      outputSize += chunk.length;

      if (outputSize > MAX_OUTPUT_BYTES) {
        outputLimitExceeded = true;
        killProcessTree(child);
        return;
      }

      target.push(chunk);
    };

    child.stdout.on('data', (chunk) => {
      collectOutput(stdoutChunks, chunk);
    });

    child.stderr.on('data', (chunk) => {
      collectOutput(stderrChunks, chunk);
    });

    child.on('error', (error) => {
      if (settled) return;

      settled = true;
      clearTimeout(timeout);
      reject(error);
    });

    child.on('close', (exitCode) => {
      if (detached) {
        killProcessTree(child);
      }

      finish({
        stdout: Buffer.concat(stdoutChunks).toString('utf8'),
        stderr: Buffer.concat(stderrChunks).toString('utf8'),
        exitCode,
        timedOut,
        outputLimitExceeded,
      });
    });

    child.stdin.on('error', () => {});

    child.stdin.end(input);
  });
};

const runProcess = ({ args, input = '', timeoutMs }) => {
  return spawnBoundedProcess({
    command: 'docker',
    args,
    input,
    timeoutMs,
  });
};

const formatExecutionResult = (result) => {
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

const startContainer = async ({ containerName, workspace, config }) => {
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

  if (result.timedOut || result.outputLimitExceeded || result.exitCode !== 0) {
    logger.error('Container startup failed:', result.stderr);

    throw new Error('Failed to start execution container');
  }
};

const compileSourceCode = async ({ containerName, config }) => {
  if (!config.compileCommand) {
    return null;
  }

  return runProcess({
    args: ['exec', '--user=1001:1001', containerName, ...config.compileCommand],
    timeoutMs: COMPILATION_TIMEOUT_MS,
  });
};

const executeInContainer = async ({ containerName, config, input }) => {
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

  return formatExecutionResult(result);
};

const removeContainer = async (containerName) => {
  const result = await runProcess({
    args: ['rm', '-f', containerName],
    timeoutMs: CLEANUP_TIMEOUT_MS,
  });

  if (
    result.timedOut ||
    result.outputLimitExceeded ||
    (result.exitCode !== 0 && !result.stderr.includes('No such container'))
  ) {
    logger.error('Container cleanup failed:', {
      containerName,
      error: result.stderr,
    });

    throw new Error('Failed to remove execution container');
  }
};

const executeTestCasesLocally = async ({ config, sourceCode, testCases }) => {
  const workspace = await mkdtemp(path.join(os.tmpdir(), 'codecourt-'));
  const sourcePath = path.join(workspace, config.filename);
  const compiledDir = path.join(workspace, 'compiled');
  const runtimeTmpDir = path.join(workspace, 'tmp');

  const safeEnv = {
    PATH: SAFE_PATH,
    HOME: runtimeTmpDir,
    TMPDIR: runtimeTmpDir,
    LANG: 'C.UTF-8',
  };

  try {
    await chmod(workspace, 0o711);
    await mkdir(compiledDir, { mode: 0o777 });
    await chmod(compiledDir, 0o777);
    await mkdir(runtimeTmpDir, { mode: 0o777 });
    await chmod(runtimeTmpDir, 0o777);

    await writeFile(sourcePath, sourceCode, {
      mode: 0o444,
    });

    if (config.localCompileCommand) {
      const compilationStartTime = Date.now();
      const compileSpec = config.localCompileCommand({
        sourcePath,
        compiledDir,
      });

      const compilation = await spawnBoundedProcess({
        command: compileSpec.command,
        args: compileSpec.args,
        timeoutMs: COMPILATION_TIMEOUT_MS,
        cwd: workspace,
        env: safeEnv,
        uid: appConfig.execution.uid,
        gid: appConfig.execution.gid,
        detached: true,
      });

      await chmod(compiledDir, 0o555);

      logger.info('Compilation time:', {
        mode: 'local',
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

    const runSpec = config.localRunCommand({
      sourcePath,
      compiledDir,
    });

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

      const rawResult = await spawnBoundedProcess({
        command: runSpec.command,
        args: runSpec.args,
        input: testCase.input ?? '',
        timeoutMs: EXECUTION_TIMEOUT_MS,
        cwd: runtimeTmpDir,
        env: safeEnv,
        uid: appConfig.execution.uid,
        gid: appConfig.execution.gid,
        detached: true,
      });

      const execution = formatExecutionResult(rawResult);
      results.push(execution);

      if (
        execution.status === 'time_limit_exceeded' ||
        execution.status === 'output_limit_exceeded'
      ) {
        stopped = true;
      }
    }

    return results;
  } finally {
    await rm(workspace, {
      recursive: true,
      force: true,
    });
  }
};

export const executeTestCases = async ({ language, sourceCode, testCases }) => {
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

  if (appConfig.execution.mode === 'local') {
    return executeTestCasesLocally({
      config,
      sourceCode,
      testCases,
    });
  }

  const workspace = await mkdtemp(path.join(os.tmpdir(), 'codecourt-'));

  const containerName = `codecourt-${randomUUID()}`;

  try {
    await chmod(workspace, 0o755);

    await writeFile(path.join(workspace, config.filename), sourceCode, {
      mode: 0o444,
    });

    await startContainer({
      containerName,
      workspace,
      config,
    });

    const compilationStartTime = Date.now();

    const compilation = await compileSourceCode({
      containerName,
      config,
    });

    if (compilation) {
      logger.info('Compilation time:', {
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

      const execution = await executeInContainer({
        containerName,
        config,
        input: testCase.input,
      });

      results.push(execution);

      if (
        execution.status === 'time_limit_exceeded' ||
        execution.status === 'output_limit_exceeded'
      ) {
        stopped = true;
      }
    }

    return results;
  } finally {
    try {
      await removeContainer(containerName);
    } finally {
      await rm(workspace, {
        recursive: true,
        force: true,
      });
    }
  }
};

export const executeSourceCode = async ({ language, sourceCode, input }) => {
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
