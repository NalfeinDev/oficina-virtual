import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    maxWorkers: 2,
    include: ['src/**/*.spec.ts'],
    coverage: {
      include: ['src/**/*.ts'],
      exclude: ['src/main.ts'],
      thresholds: { statements: 98, branches: 98, functions: 98, lines: 98 },
    },
  },
});
