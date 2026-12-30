import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    maxWorkers: 2,
    include: ['src/**/*.test.ts'],
    coverage: {
      include: ['src/**/*.ts'],
      thresholds: { statements: 98, branches: 98, functions: 98, lines: 98 },
    },
  },
});
