#!/usr/bin/env node
// Formats only the files that differ from HEAD: modified, staged or untracked.
// `pnpm format:check` checks the whole repository and never writes.

import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FORMATTED = /\.(ts|tsx|js|json|css|md)$/;

function git(args) {
  const result = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  if (result.status !== 0) {
    process.stderr.write(result.stderr);
    process.exit(result.status ?? 1);
  }
  return result.stdout.split('\n').filter(Boolean);
}

const changed = [
  ...git(['diff', '--name-only', '--diff-filter=ACMR', 'HEAD']),
  ...git(['ls-files', '--others', '--exclude-standard']),
];
const files = [...new Set(changed)].filter((file) => FORMATTED.test(file));

if (files.length === 0) {
  console.log('format: no changed files to format');
  process.exit(0);
}

// `pnpm format` puts the root node_modules/.bin on PATH, so `oxfmt` resolves here.
const result = spawnSync(
  'oxfmt',
  ['--write', '--config', '.oxfmtrc.json', '--ignore-path', '.oxfmtignore', ...files],
  { cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32' },
);
process.exit(result.status ?? 1);
