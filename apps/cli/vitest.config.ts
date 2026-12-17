import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Core is a private workspace package the CLI inlines at build time. Tests
// resolve it from source, the same way the build does.
const coreSource = fileURLToPath(new URL('../../packages/core/src/index.ts', import.meta.url));

export default defineConfig({
  resolve: {
    alias: { '@template/core': coreSource },
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary', 'json', 'lcov'],
      reportsDirectory: './coverage',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.d.ts'],
      reportOnFailure: true,
    },
  },
});
