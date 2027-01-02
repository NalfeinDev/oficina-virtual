import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    maxWorkers: 2,
    include: ['src/**/*.test.ts'],
    coverage: {
      include: ['src/**/*.{ts,js}'],
      exclude: [
        'src/antes-del-commit.ts',
        'src/buscar-en-historial.ts',
        'src/comprobar-comentarios.ts',
        'src/comprobar-documentos.ts',
        'src/comprobar-estilos.ts',
        'src/comprobar-node.js',
        'src/desarrollo.ts',
        'src/generar-cliente.ts',
        'src/prisma.ts',
        'src/verificar-rapido.ts',
        'src/verificar.ts',
      ],
      thresholds: { statements: 98, branches: 98, functions: 98, lines: 98 },
    },
  },
});
