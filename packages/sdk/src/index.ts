import { formatGreeting } from '@deessejs/core';

export function helloWorld(): string {
  return formatGreeting({ name: 'World' });
}

export { formatGreeting, type GreetingOptions } from '@deessejs/core';
