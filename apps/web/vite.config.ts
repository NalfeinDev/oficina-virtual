import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

import { PUERTO_WEB } from './puerto-de-desarrollo.js';

const RAIZ_DEL_REPOSITORIO = '../..';
const CABECERAS = { 'X-Robots-Tag': 'noindex, nofollow' };

export default defineConfig(({ command, mode }) => {
  const necesitaLaApi = command === 'serve' && mode !== 'test';
  const proxy: Record<string, string> = necesitaLaApi ? { '/api': leerDireccionDeLaApi(mode) } : {};

  return {
    plugins: [
      react(),
      ...(mode === 'test' ? [] : [babel({ presets: [reactCompilerPreset()] })]),
      tailwindcss(),
      ponerNombreEnElTitulo(),
    ],
    server: {
      port: PUERTO_WEB,
      strictPort: true,
      headers: CABECERAS,
      proxy,
      watch: {
        ignored: ['**/coverage/**', '**/dist/**', '**/dist-medir/**', '**/test-results/**'],
      },
    },
    preview: { strictPort: true, headers: CABECERAS, proxy },
    test: {
      environment: 'jsdom',
      maxWorkers: 2,
      css: true,
      include: ['src/**/*.test.{ts,tsx}'],
      setupFiles: ['src/pruebas/preparar.ts'],
      coverage: {
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/main.tsx'],
        thresholds: { statements: 98, branches: 98, functions: 98, lines: 98 },
      },
    },
  };
});

function ponerNombreEnElTitulo(): Plugin {
  return {
    name: 'nombre-en-el-titulo',
    transformIndexHtml: (html) => html.replace('%NOMBRE_APLICACION%', NOMBRE_APLICACION),
  };
}

function leerDireccionDeLaApi(modo: string): string {
  const { DIRECCION, PUERTO } = loadEnv(modo, RAIZ_DEL_REPOSITORIO, ['DIRECCION', 'PUERTO']);
  if (!DIRECCION || !PUERTO) {
    throw new Error('Faltan DIRECCION o PUERTO en el .env de la raíz del repositorio.');
  }
  return `http://${DIRECCION}:${PUERTO}`;
}
