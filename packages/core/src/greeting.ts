export interface GreetingOptions {
  /** The name to greet. */
  readonly name: string;
  /** The prefix word before the name. Defaults to "Hello". */
  readonly prefix?: string;
  /** When true, returns the greeting uppercased. */
  readonly shout?: boolean;
}

const DEFAULT_PREFIX = 'Hello';

/**
 * Build a greeting string from the given options. Pure: no I/O, no
 * side effects, no formatting beyond a single newline suffix.
 *
 * Shared between the SDK library (used as the default output of
 * `helloWorld`) and the CLI (`greet <name>` subcommand), so both
 * surfaces stay byte-for-byte identical for the same input.
 */
export function formatGreeting(options: GreetingOptions): string {
  const prefix = options.prefix ?? DEFAULT_PREFIX;
  const message = `${prefix}, ${options.name}!`;
  return options.shout ? message.toUpperCase() : message;
}
