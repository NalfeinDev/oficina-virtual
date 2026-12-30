import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    maxWorkers: 2,
    include: ['src/**/*.test.ts'],
    coverage: {
      include: ['src/**/*.ts'],
      exclude: [
        'src/antes-del-commit.ts',
        'src/base-de-datos.ts',
        'src/buscar-en-historial.ts',
        'src/comprobar-comentarios.ts',
        'src/desarrollo.ts',
        'src/verificar.ts',
      ],
      thresholds: { statements: 80, branches: 80, functions: 80, lines: 80 },
    },
  },
});
