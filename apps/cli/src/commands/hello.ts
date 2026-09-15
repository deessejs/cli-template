import type { Command } from 'commander';

export function registerHello(program: Command): void {
  program
    .command('hello')
    .description('Print a friendly greeting to stdout')
    .action(() => {
      process.stdout.write('Hello, World!\n');
    });
}
