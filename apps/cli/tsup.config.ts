import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  target: 'node22',
  outExtension({ format }) {
    return { js: format === 'esm' ? '.js' : '.cjs' };
  },
  dts: true,
  // Keep the SDK as an ordinary public dependency. Private core source is
  // never bundled into the publishable CLI.
  external: ['@template/sdk'],
  sourcemap: false,
  clean: true,
  shims: false,
  splitting: false,
  treeshake: true,
  banner: {
    js: '#!/usr/bin/env node',
  },
});
