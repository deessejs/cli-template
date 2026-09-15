import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pkgPath = join(here, '..', 'package.json');

const cached: { value: string } = { value: 'unknown' };

function loadVersion(): string {
  try {
    const raw = readFileSync(pkgPath, 'utf8');
    const pkg = JSON.parse(raw) as { version?: string };
    return pkg.version ?? 'unknown';
  } catch {
    return 'unknown';
  }
}

export function getVersion(): string {
  if (cached.value === 'unknown') {
    cached.value = loadVersion();
  }
  return cached.value;
}
