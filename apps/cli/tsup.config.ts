import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'tsup';

// The CLI is self-contained. Its one private dependency is the core workspace
// package, which is never published. This build plugin inlines core's source
// into dist/index.js, so the published package needs no core dependency and
// nothing fetches core from a registry. Core stays private.
const coreManifest = new URL('../../packages/core/package.json', import.meta.url);
const coreName = (JSON.parse(readFileSync(coreManifest, 'utf8')) as { name: string }).name;
const coreSource = fileURLToPath(new URL('../../packages/core/src/index.ts', import.meta.url));

const inlineCore = {
  name: 'inline-private-core',
  setup(build: {
    onResolve: (options: { filter: RegExp }, callback: () => { path: string }) => void;
  }) {
    const escaped = coreName.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
    build.onResolve({ filter: new RegExp(`^${escaped}$`) }, () => ({ path: coreSource }));
  },
};

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  target: 'node22',
  outExtension({ format }) {
    return { js: format === 'esm' ? '.js' : '.cjs' };
  },
  dts: true,
  // No sourcemap: it would embed the inlined core source in the published package.
  sourcemap: false,
  esbuildPlugins: [inlineCore],
  clean: true,
  shims: false,
  splitting: false,
  treeshake: true,
  banner: {
    js: '#!/usr/bin/env node',
  },
});
