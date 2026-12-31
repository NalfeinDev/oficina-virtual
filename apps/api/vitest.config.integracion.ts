import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    maxWorkers: 1,
    include: ['pruebas/**/*.spec.ts'],
    globalSetup: ['pruebas/base-de-datos.ts'],
    hookTimeout: 30_000,
    testTimeout: 30_000,
  },
});
