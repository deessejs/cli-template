export interface GreetingOptions {
  /** The name to greet. */
  readonly name: string;
  /** The prefix word before the name. Defaults to "Hello". */
  readonly prefix?: string;
  /** When true, returns the greeting uppercased. */
  readonly shout?: boolean;
}

/** Format the shared greeting exposed by both the SDK and CLI. */
export function formatGreeting(options: GreetingOptions): string {
  const message = `${options.prefix ?? 'Hello'}, ${options.name}!`;
  return options.shout ? message.toUpperCase() : message;
}

export function helloWorld(): string {
  return formatGreeting({ name: 'World' });
}
