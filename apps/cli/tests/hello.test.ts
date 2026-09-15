import { describe, it, expect } from 'vitest';
import { Command } from 'commander';
import { registerHello } from '../src/commands/hello.js';

function captureStdout(fn: () => void): string {
  const original = process.stdout.write.bind(process.stdout);
  let buffer = '';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (process.stdout.write as any) = (chunk: string | Uint8Array) => {
    buffer += typeof chunk === 'string' ? chunk : new TextDecoder().decode(chunk);
    return true;
  };
  try {
    fn();
  } finally {
    process.stdout.write = original;
  }
  return buffer;
}

describe('hello command', () => {
  it('prints "Hello, World!" to stdout', () => {
    const program = new Command();
    registerHello(program);

    const out = captureStdout(() => {
      program.parse(['node', 'deessejs', 'hello']);
    });

    expect(out).toBe('Hello, World!\n');
  });
});
