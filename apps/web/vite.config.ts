import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { type HtmlTagDescriptor, loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

import { PUERTO_WEB } from './puerto-de-desarrollo.js';
import {
  leerColoresDelArranque,
  pintarAntesDeLosEstilos,
  redactarEstiloDelArranque,
} from './src/arranque/preparar-arranque.js';
import { redactarPoliticaDeContenido } from './src/arranque/politica-de-contenido.js';

const RAIZ_DEL_REPOSITORIO = '../..';
const CABECERAS = { 'X-Robots-Tag': 'noindex, nofollow' };
const TEMA = leerEstilos('src/estilos/tema.css');
const ESTILO_DEL_ARRANQUE = redactarEstiloDelArranque(
  TEMA,
  leerEstilos('src/arranque/arranque.css'),
);
const CABECERAS_DE_LO_COMPILADO = {
  ...CABECERAS,
  'Content-Security-Policy': redactarPoliticaDeContenido(
    createHash('sha256').update(ESTILO_DEL_ARRANQUE).digest('base64'),
  ),
  'Referrer-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
};

export default defineConfig(({ command, mode }) => {
  const necesitaLaApi = command === 'serve' && mode !== 'test';
  const proxy: Record<string, string> = necesitaLaApi ? { '/api': leerDireccionDeLaApi(mode) } : {};

  return {
    plugins: [
      react(),
      ...(mode === 'test' ? [] : [babel({ presets: [reactCompilerPreset()] })]),
      tailwindcss(),
      ponerNombreEnElTitulo(),
      pintarDesdeElPrimerInstante(),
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
    preview: { strictPort: true, headers: CABECERAS_DE_LO_COMPILADO, proxy },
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

function pintarDesdeElPrimerInstante(): Plugin {
  return {
    name: 'pintar-desde-el-primer-instante',
    transformIndexHtml: {
      order: 'post',
      handler: (html) => {
        const { claro, oscuro } = leerColoresDelArranque(TEMA);
        return {
          html: pintarAntesDeLosEstilos(html),
          tags: [
            colorearNavegador('light', claro.pared),
            colorearNavegador('dark', oscuro.pared),
            { tag: 'style', children: ESTILO_DEL_ARRANQUE, injectTo: 'head' },
          ],
        };
      },
    },
  };
}

function leerEstilos(archivo: string): string {
  return readFileSync(new URL(archivo, import.meta.url), 'utf8');
}

function colorearNavegador(esquema: 'light' | 'dark', content: string): HtmlTagDescriptor {
  const media = `(prefers-color-scheme: ${esquema})`;
  return { tag: 'meta', attrs: { name: 'theme-color', media, content }, injectTo: 'head' };
}

function leerDireccionDeLaApi(modo: string): string {
  const { DIRECCION, PUERTO } = loadEnv(modo, RAIZ_DEL_REPOSITORIO, ['DIRECCION', 'PUERTO']);
  if (!DIRECCION || !PUERTO) {
    throw new Error('Faltan DIRECCION o PUERTO en el .env de la raíz del repositorio.');
  }
  return `http://${DIRECCION}:${PUERTO}`;
}
