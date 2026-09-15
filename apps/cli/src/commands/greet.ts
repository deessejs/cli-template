import type { Command } from 'commander';
import { formatGreeting } from '@template/core';

export function registerGreet(program: Command): void {
  program
    .command('greet <name>')
    .description('Greet a person by name')
    .option('-s, --shout', 'Uppercase the greeting')
    .option('-p, --prefix <prefix>', 'Override the greeting prefix', 'Hello')
    .action((name: string, options: { shout?: boolean; prefix?: string }) => {
      const message = formatGreeting({
        name,
        prefix: options.prefix,
        shout: options.shout,
      });
      process.stdout.write(`${message}\n`);
    });
}
