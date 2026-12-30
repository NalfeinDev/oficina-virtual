import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.spec.ts'],
    coverage: {
      include: ['src/**/*.ts'],
      // Solo conectan piezas: las comprueban las pruebas de integración.
      exclude: ['src/main.ts', 'src/configurar-aplicacion.ts', 'src/**/*.module.ts'],
      thresholds: { statements: 80, branches: 80, functions: 80, lines: 80 },
    },
  },
});
