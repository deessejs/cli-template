#!/usr/bin/env node
// Formats only the eligible files that Git reports as changed: staged, unstaged
// or untracked. Deleted files are skipped. `pnpm format:check` checks the whole
// repository and never writes.
//
// First use, before any commit: a repository with no HEAD has nothing to diff
// against, so staged files are compared with the empty tree and unstaged and
// untracked files are included as usual. Outside a Git repository there is no
// changed set, so the script says so and formats nothing.

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FORMATTED = /\.(ts|tsx|js|json|css|md)$/;

function git(args) {
  const result = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  if (result.error) {
    return { ok: false, lines: [], error: result.error.message };
  }
  if (result.status !== 0) {
    return { ok: false, lines: [], error: result.stderr.trim() };
  }
  return { ok: true, lines: result.stdout.split('\n').filter(Boolean), error: '' };
}

const inside = git(['rev-parse', '--is-inside-work-tree']);
if (!inside.ok || inside.lines[0] !== 'true') {
  console.log('format: not inside a Git work tree, so there is no changed set to format');
  console.log('format: run `pnpm format:check` to check the whole project');
  process.exit(0);
}

// `--relative` keeps paths relative to ROOT when the project sits below the repository root.
const collected = [
  // Unstaged: working tree compared with the index. Works on an unborn HEAD.
  git(['diff', '--relative', '--name-only', '--diff-filter=ACMR']),
  // Staged: index compared with HEAD, or with the empty tree on an unborn HEAD.
  git(['diff', '--relative', '--cached', '--name-only', '--diff-filter=ACMR']),
  // Untracked files that Git does not ignore.
  git(['ls-files', '--others', '--exclude-standard']),
];

const failed = collected.find((result) => !result.ok);
if (failed) {
  console.error(`format: could not read the Git state: ${failed.error}`);
  process.exit(1);
}

const files = [...new Set(collected.flatMap((result) => result.lines))]
  .filter((file) => FORMATTED.test(file))
  .filter((file) => existsSync(join(ROOT, file)));

if (files.length === 0) {
  console.log('format: no changed files to format');
  process.exit(0);
}

// Run the bin with node and no shell. A shell (cmd.exe on Windows) reads the
// parentheses in route groups such as app/(home)/ as syntax and mangles the paths.
const oxfmtBin = join(ROOT, 'node_modules', 'oxfmt', 'bin', 'oxfmt');
const result = spawnSync(
  process.execPath,
  [oxfmtBin, '--write', '--config', '.oxfmtrc.json', '--ignore-path', '.oxfmtignore', ...files],
  { cwd: ROOT, stdio: 'inherit' },
);
process.exit(result.status ?? 1);
