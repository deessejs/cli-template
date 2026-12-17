#!/usr/bin/env node
// Runs the root Oxlint config over known-bad and known-good fixtures. Every bad
// fixture must raise its expected rule at its expected severity, and the good
// fixtures must raise nothing. A rule that is missing, or whose severity drifts,
// fails here rather than passing silently.

import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURES = 'scripts/lint-fixtures/web';

const EXPECTED = [
  { file: 'bad/img.tsx', rule: 'no-img-element', severity: 'warning' },
  { file: 'bad/alt.tsx', rule: 'alt-text', severity: 'warning' },
  { file: 'bad/hooks.tsx', rule: 'rules-of-hooks', severity: 'error' },
  { file: 'bad/deps.tsx', rule: 'exhaustive-deps', severity: 'warning' },
  { file: 'bad/head.tsx', rule: 'no-head-element', severity: 'warning' },
  { file: 'bad/inline-script.tsx', rule: 'inline-script-id', severity: 'error' },
  { file: 'bad/sync-script.tsx', rule: 'no-sync-scripts', severity: 'error' },
  { file: 'bad/children.tsx', rule: 'no-children-prop', severity: 'error' },
  { file: 'bad/anonymous-default.ts', rule: 'no-anonymous-default-export', severity: 'warning' },
  { file: 'bad/explicit-any.ts', rule: 'no-explicit-any', severity: 'error' },
];

const SEVERITY = { warning: ['warning', 'warn'], error: ['error'] };

function lint(paths) {
  const oxlintBin = join(ROOT, 'node_modules', 'oxlint', 'bin', 'oxlint');
  const result = spawnSync(
    process.execPath,
    [oxlintBin, '-c', '.oxlintrc.json', '--format=json', ...paths],
    { cwd: ROOT, encoding: 'utf8' },
  );
  if (result.error || !result.stdout) {
    throw new Error(`oxlint produced no JSON output: ${result.error ?? result.stderr}`);
  }
  return JSON.parse(result.stdout).diagnostics ?? [];
}

const failures = [];

for (const { file, rule, severity } of EXPECTED) {
  const path = `${FIXTURES}/${file}`;
  const found = lint([path]).filter(
    (diagnostic) =>
      diagnostic.code?.endsWith(`(${rule})`) &&
      diagnostic.filename?.replaceAll('\\', '/').endsWith(path),
  );
  if (found.length === 0) {
    failures.push(`${path}: expected ${rule} to fire, and it did not`);
    continue;
  }
  if (!found.some((diagnostic) => SEVERITY[severity].includes(diagnostic.severity))) {
    const got = found.map((diagnostic) => diagnostic.severity).join(', ');
    failures.push(`${path}: ${rule} fired as ${got}, expected ${severity}`);
  }
}

const clean = lint([`${FIXTURES}/good`]);
for (const diagnostic of clean) {
  failures.push(`good fixture raised ${diagnostic.code} at ${diagnostic.filename}`);
}

if (failures.length > 0) {
  for (const failure of failures) console.error(`::error::${failure}`);
  process.exit(1);
}

console.log(
  `lint fixtures: ${EXPECTED.length} bad fixtures raised their expected rule and severity; good fixtures are clean`,
);
