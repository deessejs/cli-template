import { describe, it, expect } from 'vitest';
import { helloWorld, formatGreeting } from '../src/index.js';

describe('helloWorld', () => {
  it('returns the default greeting', () => {
    expect(helloWorld()).toBe('Hello, World!');
  });
});

describe('formatGreeting (the public SDK contract)', () => {
  it('formats the greeting from the supplied options', () => {
    expect(formatGreeting({ name: 'David', prefix: 'Hi', shout: true })).toBe('HI, DAVID!');
  });
});
