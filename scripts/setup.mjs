#!/usr/bin/env node
// @ts-check
/**
 * Bootstrap script for the cli-template.
 *
 * Idempotent. Run with `pnpm setup` after cloning the template. Rewrites
 * the SDK and the CLI names plus repository metadata across the repo so
 * downstream consumers don't have to do a manual find-and-replace.
 *
 * Usage:
 *   pnpm setup                                # interactive
 *   pnpm setup --yes                          # accept defaults
 *   pnpm setup --name @scope/sdk              # pre-fill the SDK name
 *   pnpm setup --cli-name @scope/cli          # pre-fill the CLI name
 *   pnpm setup --bin <binary>                 # pre-fill the CLI binary name
 *   pnpm setup --repo org/foo                 # pre-fill the GitHub repo
 *
 * If `.setup-done` exists and matches the current configuration, exits 0
 * without writing. To force a re-run, delete `.setup-done`.
 */

import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output, argv, exit } from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const SETUP_DONE = join(ROOT, '.setup-done');
const SDK_DIR = join(ROOT, 'packages', 'sdk');
const SDK_PKG_JSON = join(SDK_DIR, 'package.json');
const CLI_DIR = join(ROOT, 'apps', 'cli');
const CLI_PKG_JSON = join(CLI_DIR, 'package.json');
const WEB_PKG = join(ROOT, 'apps', 'web', 'package.json');
const ROOT_PKG = join(ROOT, 'package.json');
const README = join(ROOT, 'README.md');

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

function defaultScopedName(current, fallback) {
  return current?.startsWith('@') ? current : fallback;
}

function defaultRepo(currentUrl) {
  const m = currentUrl?.match(/github\.com[:/]([^/]+)\/([^/]+?)(?:\.git)?$/);
  return m ? `${m[1]}/${m[2]}` : 'org/repo';
}

function defaultBinName(scope) {
  // "deessejs" → "deessejs"; "acme" → "acme"
  return scope.replace(/^@/, '');
}

async function prompt(question, fallback) {
  if (parseArgs().yes) return fallback;
  const rl = createInterface({ input, output });
  try {
    const answer = await rl.question(`${question} [${fallback}]: `);
    return answer.trim() || fallback;
  } finally {
    rl.close();
  }
}

function rewriteRepository(obj, repo, directory) {
  obj.repository = {
    type: 'git',
    url: `git+https://github.com/${repo}.git`,
    directory,
  };
  obj.homepage = `https://github.com/${repo}#readme`;
  obj.bugs = { url: `https://github.com/${repo}/issues` };
}

function applyToSdkPackageJson(name, repo) {
  // Surgical rewrite — only the keys we touch are modified; everything
  // else (scripts, devDependencies, vitest config contents) is preserved.
  const pkg = readJson(SDK_PKG_JSON);
  pkg.name = name;
  rewriteRepository(pkg, repo, 'packages/sdk');
  writeJson(SDK_PKG_JSON, pkg);
  return pkg.name;
}

function applyToCliPackageJson(cliName, binName, repo) {
  // Surgical rewrite — preserve the rest of the manifest.
  const pkg = readJson(CLI_PKG_JSON);
  pkg.name = cliName;
  pkg.bin = { [binName]: './dist/index.js' };
  rewriteRepository(pkg, repo, 'apps/cli');
  writeJson(CLI_PKG_JSON, pkg);
  return { cliName: pkg.name, binName };
}

function applyToWebPackageJson(repo) {
  // apps/web is a private workspace; only sync metadata when present.
  if (!existsSync(WEB_PKG)) return;
  const pkg = readJson(WEB_PKG);
  let changed = false;
  if (pkg.homepage !== undefined) {
    pkg.homepage = `https://github.com/${repo}#readme`;
    changed = true;
  }
  if (pkg.bugs !== undefined) {
    pkg.bugs = { url: `https://github.com/${repo}/issues` };
    changed = true;
  }
  if (changed) writeJson(WEB_PKG, pkg);
}

function applyToRootPackageJson(repo) {
  const pkg = readJson(ROOT_PKG);
  if (pkg.repository?.url) {
    pkg.repository = {
      ...pkg.repository,
      type: 'git',
      url: `git+https://github.com/${repo}.git`,
    };
  }
  writeJson(ROOT_PKG, pkg);
}

function updateReadme(repo) {
  if (!existsSync(README)) return;
  const current = readFileSync(README, 'utf8');
  const next = current
    .replaceAll('deessejs/cli-template', `${repo}`)
    .replaceAll('https://github.com/deessejs/cli-template', `https://github.com/${repo}`);
  if (next !== current) writeFileSync(README, next);
}

function readMarker() {
  if (!existsSync(SETUP_DONE)) return null;
  try {
    return JSON.parse(readFileSync(SETUP_DONE, 'utf8'));
  } catch {
    return null;
  }
}

function writeMarker({ name, cliName, bin, repo, author }) {
  writeFileSync(
    SETUP_DONE,
    JSON.stringify(
      { name, cliName, bin, repo, author, timestamp: new Date().toISOString() },
      null,
      2
    ) + '\n'
  );
}

function maybeRenamePackageDir(currentName, currentDir) {
  const shortName = currentName.replace(/^@.*?\//, '');
  const target = join(dirname(currentDir), shortName);
  if (currentDir === target) return;
  if (!existsSync(target)) renameSync(currentDir, target);
}

async function main() {
  const args = parseArgs();
  const currentSdkPkg = readJson(SDK_PKG_JSON);
  const currentCliPkg = existsSync(CLI_PKG_JSON) ? readJson(CLI_PKG_JSON) : null;
  const marker = readMarker();

  const name = args.name ?? (await prompt('SDK name (e.g. @scope/sdk)', defaultScopedName(currentSdkPkg.name, '@scope/sdk')));
  const cliName = args.cliName ?? (await prompt('CLI name (e.g. @scope/cli)', defaultScopedName(currentCliPkg?.name, '@scope/cli')));
  const bin = args.bin ?? (await prompt('CLI binary name', defaultBinName(cliName.split('/')[0] ?? 'cli')));
  const repo =
    args.repo ??
    (await prompt('GitHub repo (owner/name)', defaultRepo(currentSdkPkg.repository?.url)));
  const author = await prompt('Author (e.g. "Acme <hello@acme.com>")', marker?.author ?? '');

  if (
    marker &&
    marker.name === name &&
    marker.cliName === cliName &&
    marker.bin === bin &&
    marker.repo === repo
  ) {
    console.log(`✓ Already configured: ${name} + ${cliName} (bin: ${bin}) → ${repo}.`);
    return;
  }

  const newName = applyToSdkPackageJson(name, repo);
  const { cliName: newCliName, binName: newBin } = applyToCliPackageJson(cliName, bin, repo);
  applyToWebPackageJson(repo);
  applyToRootPackageJson(repo);
  updateReadme(repo);
  maybeRenamePackageDir(newName, SDK_DIR);
  writeMarker({ name: newName, cliName: newCliName, bin: newBin, repo, author });

  console.log('');
  console.log(`  Setup complete:`);
  console.log(`    SDK: ${newName}`);
  console.log(`    CLI: ${newCliName} (binary: ${newBin})`);
  console.log(`    Repo: ${repo}`);
  console.log('');
  console.log(
    '  Next: pnpm install && pnpm lint && pnpm type-check && pnpm test:run && pnpm build'
  );
}

main().catch((err) => {
  console.error(err);
  exit(1);
});
