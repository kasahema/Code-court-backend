import { spawn } from 'node:child_process';
import {
  mkdtemp,
  writeFile,
  readFile,
  rm,
  chmod,
} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const LANGUAGE_CONFIG = {
  python: {
    image: 'python:3.12-slim',
    filename: 'main.py',
    command: ['python', '/workspace/main.py'],
  },
  java: {
    image: 'eclipse-temurin:21-jdk',
    filename: 'Main.java',
    command: [
      'sh',
      '-c',
      'javac -d /tmp /workspace/Main.java && java -Xmx64m -XX:ActiveProcessorCount=1 -cp /tmp Main',
    ],
  },
};

const EXECUTION_TIMEOUT_MS = 150000;
const MAX_OUTPUT_BYTES = 256 * 1024;

const runProcess = ({
  args,
  input,
  timeoutMs,
}) => {
  return new Promise((resolve, reject) => {
    const docker = spawn('docker', args, {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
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
      outputSize += chunk.length;

      if (outputSize > MAX_OUTPUT_BYTES) {
        outputLimitExceeded = true;
        docker.kill('SIGKILL');
        return target;
      }

      return target + chunk.toString('utf8');
    };

    docker.stdout.on('data', (chunk) => {
      stdout = collectOutput(stdout, chunk);
    });

    docker.stderr.on('data', (chunk) => {
      stderr = collectOutput(stderr, chunk);
    });

    docker.on('error', (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      reject(error);
    });

    docker.on('close', (exitCode) => {
      finish({
        stdout,
        stderr,
        exitCode,
        timedOut,
        outputLimitExceeded,
      });
    });

    docker.stdin.on('error', () => {});
    docker.stdin.end(input);
  });
};

const removeContainer = async (cidFile) => {
  try {
    const containerId = (
      await readFile(cidFile, 'utf8')
    ).trim();

    if (!containerId) return;

    await new Promise((resolve) => {
      const docker = spawn('docker', ['rm', '-f', containerId], {
        stdio: 'ignore',
      });

      const timeout = setTimeout(() => {
        docker.kill('SIGKILL');
        resolve();
      }, 3000);

      docker.on('error', () => {
        clearTimeout(timeout);
        resolve();
      });

      docker.on('close', () => {
        clearTimeout(timeout);
        resolve();
      });
    });
  } catch {
    // Ignore cleanup errors because the container may already be removed.
  }
};

export const executeSourceCode = async ({
  language,
  sourceCode,
  input,
}) => {
  const config = LANGUAGE_CONFIG[language];

  if (!config) {
    throw new Error('Unsupported programming language');
  }

  const workspace = await mkdtemp(path.join(os.tmpdir(), 'codecourt-'));
  const cidFile = `${workspace}.cid`;

  try {
    await chmod(workspace, 0o755);

    await writeFile(path.join(workspace, config.filename), sourceCode, {
      mode: 0o444,
    });

    const dockerArgs = [
      'run',
      '--cidfile',
      cidFile,
      '--rm',
      '--interactive',
      '--network=none',
      '--memory=128m',
      '--memory-swap=128m',
      '--cpus=0.5',
      '--pids-limit=64',
      '--ulimit=nofile=64:64',
      '--ulimit=fsize=1048576:1048576',
      '--read-only',
      '--tmpfs',
      '/tmp:rw,noexec,nosuid,size=32m',
      '--cap-drop=ALL',
      '--security-opt=no-new-privileges',
      '--user=1000:1000',
      '--mount',
      `type=bind,source=${workspace},target=/workspace,readonly`,
      '--workdir=/workspace',
      config.image,
      ...config.command,
    ];

    const result = await runProcess({
      args: dockerArgs,
      input,
      timeoutMs: EXECUTION_TIMEOUT_MS,
      cidFile,
    });

    if (result.timedOut) {
      return {
        status: 'time_limit_exceeded',
        output: result.stdout,
        error: null,
      };
    }

    if (result.outputLimitExceeded) {
      return {
        status: 'output_limit_exceeded',
        output: '',
        error: 'Program output exceeded the allowed limit',
      };
    }

    if (result.exitCode !== 0) {
      return {
        status: 'runtime_error',
        output: result.stdout,
        error: result.stderr.slice(0, MAX_OUTPUT_BYTES),
      };
    }

    return {
      status: 'completed',
      output: result.stdout,
      error: null,
    };
  } finally {
    await removeContainer(cidFile);
    await rm(workspace, { recursive: true, force: true });
    await rm(cidFile, { force: true });
  }
};
