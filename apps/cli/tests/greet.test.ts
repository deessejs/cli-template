import { describe, it, expect } from 'vitest';
import { Command } from 'commander';
import { registerGreet } from '../src/commands/greet.js';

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

function makeProgram(): Command {
  const program = new Command();
  registerGreet(program);
  return program;
}

describe('greet command', () => {
  it('greet David prints "Hello, David!"', () => {
    const out = captureStdout(() => {
      makeProgram().parse(['node', 'deessejs', 'greet', 'David']);
    });
    expect(out).toBe('Hello, David!\n');
  });

  it('--shout uppercases the output', () => {
    const out = captureStdout(() => {
      makeProgram().parse(['node', 'deessejs', 'greet', 'david', '--shout']);
    });
    expect(out).toBe('HELLO, DAVID!\n');
  });

  it('--prefix changes the greeting', () => {
    const out = captureStdout(() => {
      makeProgram().parse(['node', 'deessejs', 'greet', 'David', '--prefix', 'Hi']);
    });
    expect(out).toBe('Hi, David!\n');
  });

  it('-p short flag also changes the prefix', () => {
    const out = captureStdout(() => {
      makeProgram().parse(['node', 'deessejs', 'greet', 'David', '-p', 'Howdy']);
    });
    expect(out).toBe('Howdy, David!\n');
  });
});
