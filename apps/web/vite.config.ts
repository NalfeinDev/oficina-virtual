import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { type HtmlTagDescriptor, loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

import { PUERTO_WEB } from './puerto-de-desarrollo.js';
import { aplicarTema } from './src/arranque/aplicar-tema.js';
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
const LARGO_DE_LA_HUELLA = 8;
const GUION_DEL_TEMA = prepararGuionDelTema();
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
      servirElGuionDelTema(),
    ],
    server: {
      port: PUERTO_WEB,
      strictPort: true,
      headers: CABECERAS,
      proxy,
      watch: {
        ignored: ['**/coverage/**', '**/dist/**', '**/dist-*/**', '**/test-results/**'],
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
            colorearNavegador(claro.pared, oscuro.pared),
            { tag: 'script', attrs: { src: `/${GUION_DEL_TEMA.nombre}` }, injectTo: 'head' },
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

function colorearNavegador(claro: string, oscuro: string): HtmlTagDescriptor {
  const attrs = {
    name: 'theme-color',
    content: claro,
    'data-claro': claro,
    'data-oscuro': oscuro,
  };
  return { tag: 'meta', attrs, injectTo: 'head' };
}

function prepararGuionDelTema() {
  const codigo = `(${aplicarTema.toString()})();`;
  const huella = createHash('sha256').update(codigo).digest('hex').slice(0, LARGO_DE_LA_HUELLA);
  return { codigo, nombre: `assets/tema-${huella}.js` };
}

function servirElGuionDelTema(): Plugin {
  const { codigo, nombre } = GUION_DEL_TEMA;
  return {
    name: 'servir-el-guion-del-tema',
    configureServer: ({ middlewares }) => {
      middlewares.use(`/${nombre}`, (_peticion, respuesta) => {
        respuesta.setHeader('Content-Type', 'text/javascript').end(codigo);
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: nombre, source: codigo });
    },
  };
}

function leerDireccionDeLaApi(modo: string): string {
  const { DIRECCION, PUERTO } = loadEnv(modo, RAIZ_DEL_REPOSITORIO, ['DIRECCION', 'PUERTO']);
  if (!DIRECCION || !PUERTO) {
    throw new Error('Faltan DIRECCION o PUERTO en el .env de la raíz del repositorio.');
  }
  return `http://${DIRECCION}:${PUERTO}`;
}
