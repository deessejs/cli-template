import { formatGreeting } from '@template/core';

export function helloWorld(): string {
  return formatGreeting({ name: 'World' });
}

export { formatGreeting, type GreetingOptions } from '@template/core';
