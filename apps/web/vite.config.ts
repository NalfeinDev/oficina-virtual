import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

import { PUERTO_WEB } from './puerto-de-desarrollo.js';

const RAIZ_DEL_REPOSITORIO = '../..';

export default defineConfig(({ command, mode }) => {
  // "serve" es tanto el servidor de desarrollo como la vista previa de lo compilado.
  const necesitaLaApi = command === 'serve' && mode !== 'test';
  const proxy: Record<string, string> = necesitaLaApi ? { '/api': leerDireccionDeLaApi(mode) } : {};

  return {
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
      ponerNombreEnElTitulo(),
    ],
    server: {
      port: PUERTO_WEB,
      strictPort: true,
      proxy,
      // Los generan las pruebas y la compilación: sin esto recargan la página.
      watch: { ignored: ['**/coverage/**', '**/dist/**', '**/test-results/**'] },
    },
    preview: { strictPort: true, proxy },
    test: {
      environment: 'jsdom',
      include: ['src/**/*.test.{ts,tsx}'],
      setupFiles: ['src/pruebas/preparar.ts'],
      coverage: {
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/main.tsx', 'src/pruebas/**'],
        thresholds: { statements: 80, branches: 80, functions: 80, lines: 80 },
      },
    },
  };
});

/** `index.html` no puede importar la constante, así que se rellena al servirlo y al compilarlo. */
function ponerNombreEnElTitulo(): Plugin {
  return {
    name: 'nombre-en-el-titulo',
    transformIndexHtml: (html) => html.replace('%NOMBRE_APLICACION%', NOMBRE_APLICACION),
  };
}

/** Las mismas variables que lee la API. Se quedan aquí: no llegan al navegador. */
function leerDireccionDeLaApi(modo: string): string {
  const { DIRECCION, PUERTO } = loadEnv(modo, RAIZ_DEL_REPOSITORIO, ['DIRECCION', 'PUERTO']);
  if (!DIRECCION || !PUERTO) {
    throw new Error('Faltan DIRECCION o PUERTO en el .env de la raíz del repositorio.');
  }
  return `http://${DIRECCION}:${PUERTO}`;
}
