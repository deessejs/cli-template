import { describe, it, expect } from 'vitest';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..', '..', '..');
const binaryPath = join(repoRoot, 'apps', 'cli', 'dist', 'index.js');

interface RunResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

async function runCli(args: string[]): Promise<RunResult> {
  if (!existsSync(binaryPath)) {
    throw new Error(
      `Binary not built. Run "pnpm --filter @template/cli build" first (looked at ${binaryPath}).`
    );
  }
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [binaryPath, ...args], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString('utf8');
    });
    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf8');
    });
    child.on('error', reject);
    child.on('close', (code) => {
      resolve({ stdout, stderr, exitCode: code ?? 0 });
    });
  });
}

describe('CLI integration (spawned binary)', () => {
  it('runs hello', async () => {
    const result = await runCli(['hello']);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toBe('Hello, World!\n');
    expect(result.stderr).toBe('');
  });

  it('runs greet with name', async () => {
    const result = await runCli(['greet', 'David']);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toBe('Hello, David!\n');
  });

  it('runs greet with --shout', async () => {
    const result = await runCli(['greet', 'david', '--shout']);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toBe('HELLO, DAVID!\n');
  });

  it('prints help on --help', async () => {
    const result = await runCli(['--help']);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain('Usage:');
    expect(result.stdout).toContain('hello');
    expect(result.stdout).toContain('greet');
  });

  it('prints version on --version', async () => {
    const result = await runCli(['--version']);
    expect(result.exitCode).toBe(0);
    expect(result.stdout.trim()).toMatch(/^\d+\.\d+\.\d+/);
  });

  it('exits non-zero on unknown subcommand', async () => {
    const result = await runCli(['nope']);
    expect(result.exitCode).not.toBe(0);
    expect(result.stderr).toContain('unknown command');
  });
});
