import type { Command } from 'commander';

export function registerGreet(program: Command): void {
  program
    .command('greet <name>')
    .description('Greet a person by name')
    .option('-s, --shout', 'Uppercase the greeting')
    .option('-p, --prefix <prefix>', 'Override the greeting prefix', 'Hello')
    .action((name: string, options: { shout?: boolean; prefix?: string }) => {
      const prefix = options.prefix ?? 'Hello';
      const message = `${prefix}, ${name}!`;
      const out = options.shout ? message.toUpperCase() : message;
      process.stdout.write(`${out}\n`);
    });
}
