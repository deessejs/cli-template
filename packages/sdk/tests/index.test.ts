import { describe, it, expect } from 'vitest';
import { helloWorld, formatGreeting } from '../src/index.js';

describe('helloWorld', () => {
  it('returns the default greeting', () => {
    expect(helloWorld()).toBe('Hello, World!');
  });
});

describe('formatGreeting (re-exported from @deessejs/core)', () => {
  it('passes options through to core', () => {
    expect(formatGreeting({ name: 'David', prefix: 'Hi', shout: true })).toBe(
      'HI, DAVID!'
    );
  });
});
