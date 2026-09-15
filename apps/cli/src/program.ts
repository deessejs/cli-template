import { Command } from 'commander';
import { registerHello } from './commands/hello.js';
import { registerGreet } from './commands/greet.js';
import { getVersion } from './version.js';

export function buildProgram(): Command {
  const program = new Command();
  program
    .name('template')
    .description('Example CLI from cli-template — replace with your own commands')
    .version(getVersion());

  registerHello(program);
  registerGreet(program);

  return program;
}
