#!/usr/bin/env node
// @ts-check
/**
 * Bootstrap script for the cli-template.
 *
 * Renames the SDK, the CLI, the CLI binary and the repository metadata across
 * the whole repository in one pass: manifests, sources, READMEs, GitHub
 * workflows and the pnpm lockfile importers. The lockfile is rewritten with
 * the packages, so `pnpm install --frozen-lockfile` keeps passing after a
 * rename.
 *
 * Idempotent. Run with `pnpm setup` after cloning the template. The names
 * recorded in `.setup-done` are the source of truth for the current state, so
 * a later run renames from them. Do not delete `.setup-done` after a rename.
 *
 * Usage:
 *   pnpm setup                                # interactive
 *   pnpm setup --yes                          # accept defaults
 *   pnpm setup --name @scope/sdk              # pre-fill the SDK name
 *   pnpm setup --cli-name @scope/cli          # pre-fill the CLI name
 *   pnpm setup --bin <binary>                 # pre-fill the CLI binary name
 *   pnpm setup --repo org/foo                 # pre-fill the GitHub repo
 *
 * The SDK directory is renamed to its basename, so `@scope/my-sdk` moves
 * `packages/sdk` to `packages/my-sdk`. The core library is never published:
 * it is renamed to `<sdk scope>/core` and stays private.
 */

import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output, argv, exit } from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const SETUP_SCRIPT = join(__dirname, 'setup.mjs');
const SETUP_DONE = join(ROOT, '.setup-done');
const ROOT_PKG = join(ROOT, 'package.json');
const CLI_DIR = join(ROOT, 'apps', 'cli');
const CLI_PKG = join(CLI_DIR, 'package.json');
const CLI_README = join(CLI_DIR, 'README.md');
const CLI_PROGRAM = join(CLI_DIR, 'src', 'program.ts');

/** The names this template ships with. Used when `.setup-done` does not exist. */
const SHIPPED = {
  sdk: '@template/sdk',
  cli: '@template/cli',
  core: '@template/core',
  sdkDir: 'packages/sdk',
  bin: 'template',
  repo: 'deessejs/cli-template',
};

/** Directories that are never rewritten: build output, dependencies, VCS. */
const SKIPPED_DIRS = new Set([
  '.git',
  'node_modules',
  'dist',
  '.turbo',
  '.next',
  '.source',
  'coverage',
]);

const SCOPED_NAME = /^@[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*$/;
const BIN_NAME = /^[a-z0-9][a-z0-9._-]*$/;
const REPO_SLUG = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

function parseArgs() {
  const args = {
    yes: false,
    name: undefined,
    cliName: undefined,
    bin: undefined,
    repo: undefined,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--yes' || a === '-y') args.yes = true;
    else if (a === '--name') args.name = argv[++i];
    else if (a.startsWith('--name=')) args.name = a.slice('--name='.length);
    else if (a === '--cli-name') args.cliName = argv[++i];
    else if (a.startsWith('--cli-name=')) args.cliName = a.slice('--cli-name='.length);
    else if (a === '--bin') args.bin = argv[++i];
    else if (a.startsWith('--bin=')) args.bin = a.slice('--bin='.length);
    else if (a === '--repo') args.repo = argv[++i];
    else if (a.startsWith('--repo=')) args.repo = a.slice('--repo='.length);
  }
  return args;
}

function readJson(p) {
  return JSON.parse(readFileSync(p, 'utf8'));
}

function writeJson(p, o) {
  writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
}

function scopeOf(name) {
  return name.split('/')[0];
}

function baseOf(name) {
  return name.split('/')[1];
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function prompt(question, fallback, yes) {
  if (yes) return fallback;
  const rl = createInterface({ input, output });
  try {
    const answer = await rl.question(`${question} [${fallback}]: `);
    return answer.trim() || fallback;
  } finally {
    rl.close();
  }
}

function readMarker() {
  if (!existsSync(SETUP_DONE)) return null;
  try {
    return JSON.parse(readFileSync(SETUP_DONE, 'utf8'));
  } catch {
    return null;
  }
}

function writeMarker(state) {
  writeFileSync(
    SETUP_DONE,
    JSON.stringify({ ...state, timestamp: new Date().toISOString() }, null, 2) + '\n'
  );
}

/**
 * The names the repository currently carries. A marker written by an earlier
 * run wins over the shipped names. A marker from the first version of this
 * script has no `coreName`, because that version did not rename the core.
 */
function currentNames(marker) {
  if (!marker) return { ...SHIPPED };
  return {
    sdk: marker.name,
    cli: marker.cliName,
    core: marker.coreName ?? SHIPPED.core,
    sdkDir: marker.sdkDir ?? `packages/${baseOf(marker.name)}`,
    bin: marker.bin,
    repo: marker.repo,
  };
}

function assertValid(value, pattern, label, example) {
  if (!pattern.test(value)) {
    throw new Error(`${label} "${value}" is not valid. Expected something like ${example}.`);
  }
}

/** Every file under `dir`, skipping the directories in SKIPPED_DIRS. */
function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(entry.name)) yield* walk(path);
    } else if (entry.isFile()) {
      yield path;
    }
  }
}

/** Applies a text transform to a file and writes it only when it changes. */
function rewriteFile(file, transform) {
  if (!existsSync(file)) return false;
  const before = readFileSync(file, 'utf8');
  const after = transform(before);
  if (after === before) return false;
  writeFileSync(file, after);
  return true;
}

function replaceAll(text, pairs) {
  let result = text;
  for (const [from, to] of pairs) result = result.split(from).join(to);
  return result;
}

async function main() {
  const args = parseArgs();
  const marker = readMarker();
  const from = currentNames(marker);

  const name = args.name ?? (await prompt('SDK name (e.g. @scope/sdk)', from.sdk, args.yes));
  const cliName =
    args.cliName ?? (await prompt('CLI name (e.g. @scope/cli)', from.cli, args.yes));
  const bin =
    args.bin ??
    (await prompt(
      'CLI binary name',
      scopeOf(cliName).replace(/^@/, ''),
      args.yes
    ));
  const repo = args.repo ?? (await prompt('GitHub repo (owner/name)', from.repo, args.yes));
  const author = await prompt('Author (e.g. "Acme <hello@acme.com>")', marker?.author ?? '', args.yes);

  assertValid(name, SCOPED_NAME, 'SDK name', '@scope/sdk');
  assertValid(cliName, SCOPED_NAME, 'CLI name', '@scope/cli');
  assertValid(bin, BIN_NAME, 'CLI binary name', 'acme');
  assertValid(repo, REPO_SLUG, 'GitHub repo', 'owner/name');
  if (baseOf(name) === 'core' || baseOf(cliName) === 'core') {
    throw new Error('The name "core" is reserved for the shared core library.');
  }

  const to = {
    sdk: name,
    cli: cliName,
    core: `${scopeOf(name)}/core`,
    sdkDir: `packages/${baseOf(name)}`,
    bin,
    repo,
  };

  if (
    marker &&
    marker.name === to.sdk &&
    marker.cliName === to.cli &&
    marker.bin === to.bin &&
    marker.repo === to.repo
  ) {
    console.log(`✓ Already configured: ${to.sdk} + ${to.cli} (bin: ${to.bin}) → ${to.repo}.`);
    return;
  }

  // 1. Move the SDK directory first, so the file walk below sees the new paths.
  const fromDir = join(ROOT, from.sdkDir);
  const toDir = join(ROOT, to.sdkDir);
  if (fromDir !== toDir && existsSync(fromDir)) {
    if (existsSync(toDir)) {
      throw new Error(`Cannot rename ${from.sdkDir} to ${to.sdkDir}: the target already exists.`);
    }
    renameSync(fromDir, toDir);
  }

  // 2. Rewrite every text file. Longest names first, so no name is a prefix of another.
  const pairs = [
    [from.core, to.core],
    [from.sdk, to.sdk],
    [from.cli, to.cli],
    [from.sdkDir, to.sdkDir],
    [from.repo, to.repo],
  ].filter(([a, b]) => a !== b);

  let rewritten = 0;
  for (const file of walk(ROOT)) {
    if (file === SETUP_SCRIPT) continue;
    if (rewriteFile(file, (text) => replaceAll(text, pairs))) rewritten++;
  }

  // 3. Fields that cannot be expressed as a plain text replacement.
  const cliPkg = readJson(CLI_PKG);
  cliPkg.bin = { [to.bin]: './dist/index.js' };
  writeJson(CLI_PKG, cliPkg);

  // The root package is named after the repository (template rule 4).
  const rootPkg = readJson(ROOT_PKG);
  rootPkg.name = basename(to.repo);
  writeJson(ROOT_PKG, rootPkg);

  // The binary name shows in --help output and in the CLI README.
  rewriteFile(CLI_PROGRAM, (text) =>
    text.split(`.name('${from.bin}')`).join(`.name('${to.bin}')`)
  );
  rewriteFile(CLI_README, (text) =>
    text.replace(new RegExp(`^${escapeRegExp(from.bin)} `, 'gm'), `${to.bin} `)
  );

  writeMarker({
    name: to.sdk,
    cliName: to.cli,
    bin: to.bin,
    repo: to.repo,
    author,
    sdkDir: to.sdkDir,
    coreName: to.core,
  });

  console.log('');
  console.log('  Setup complete:');
  console.log(`    SDK:  ${to.sdk} (${to.sdkDir})`);
  console.log(`    Core: ${to.core} (private)`);
  console.log(`    CLI:  ${to.cli} (binary: ${to.bin})`);
  console.log(`    Repo: ${to.repo}`);
  console.log(`    Files rewritten: ${rewritten}`);
  console.log('');
  console.log('  Next: pnpm install --frozen-lockfile && pnpm build');
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  exit(1);
});
