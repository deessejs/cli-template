import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Resolve the same public SDK contract used by the built CLI.
const sdkSource = fileURLToPath(new URL('../../packages/sdk/src/index.ts', import.meta.url));

export default defineConfig({
  resolve: {
    alias: { '@template/sdk': sdkSource },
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
