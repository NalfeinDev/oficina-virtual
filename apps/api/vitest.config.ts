import { defineConfig } from 'vitest/config';

const RAMA_DEL_COMPILADOR = /typeof (\w+) === "undefined" \? Object : \1/g;

export default defineConfig({
  plugins: [
    {
      name: 'sin-ramas-del-compilador',
      enforce: 'post',
      transform: (codigo) => ({
        code: codigo.replaceAll(RAMA_DEL_COMPILADOR, (rama, clase: string) =>
          clase.padEnd(rama.length),
        ),
        map: null,
      }),
    },
  ],
  test: {
    maxWorkers: 2,
    include: ['src/**/*.spec.ts'],
    coverage: {
      include: ['src/**/*.ts'],
      exclude: ['src/**/main.ts', 'src/generado/**'],
      thresholds: { statements: 98, branches: 98, functions: 98, lines: 98 },
    },
  },
});
