import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    coverage: {
      include: ['src/**/*.ts'],
      // Encadenan piezas o hablan con Docker: se comprueban al usarlos.
      exclude: [
        'src/antes-del-commit.ts',
        'src/base-de-datos.ts',
        'src/buscar-en-historial.ts',
        'src/desarrollo.ts',
        'src/verificar.ts',
      ],
      thresholds: { statements: 80, branches: 80, functions: 80, lines: 80 },
    },
  },
});
