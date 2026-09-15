import { describe, it, expect } from 'vitest';
import { formatGreeting } from '../src/index.js';

describe('formatGreeting', () => {
  it('defaults to "Hello, <name>!"', () => {
    expect(formatGreeting({ name: 'World' })).toBe('Hello, World!');
  });

  it('honors a custom prefix', () => {
    expect(formatGreeting({ name: 'David', prefix: 'Hi' })).toBe('Hi, David!');
  });

  it('uppercases when shout is true', () => {
    expect(formatGreeting({ name: 'david', shout: true })).toBe('HELLO, DAVID!');
  });

  it('combines prefix and shout', () => {
    expect(formatGreeting({ name: 'David', prefix: 'Howdy', shout: true })).toBe(
      'HOWDY, DAVID!'
    );
  });
});
