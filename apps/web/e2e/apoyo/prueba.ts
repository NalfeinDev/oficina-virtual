import { type BrowserContext, expect, test as pruebaBase } from '@playwright/test';

import { vigilarLaPolitica } from './politica.js';
import { ApiDePruebas } from './api.js';
import { BuzonDeCorreo } from './buzon.js';
import { apuntarPaginas, buscarSinApuntar } from './paginas-visitadas.js';
import { prepararCookieDeSesion, reutilizarOCrearCuenta } from './cuenta.js';

export const prueba = pruebaBase.extend<{
  api: ApiDePruebas;
  buzon: BuzonDeCorreo;
  politica: string[];
  paginas: void;
  tema: void;
}>({
  politica: [
    async ({ context }, usar, informe) => {
      const incumplimientos = await vigilarLaPolitica(context);
      await usar(incumplimientos);
      if (informe.status === informe.expectedStatus) expect(incumplimientos).toEqual([]);
    },
    { auto: true },
  ],
  tema: [
    async ({ context }, usar) => {
      await context.addInitScript(() => localStorage.setItem('tema', 'dispositivo'));
      await usar();
    },
    { auto: true },
  ],
  paginas: [
    async ({ browser, context }, usar, informe) => {
      const visitadas = new Set<string>();
      const apuntarEnOtro = (otro: BrowserContext) => apuntarPaginas(otro, visitadas);
      apuntarPaginas(context, visitadas);
      browser.on('context', apuntarEnOtro);
      await usar();
      browser.off('context', apuntarEnOtro);
      expect(
        buscarSinApuntar(informe.file, visitadas),
        'Añádelas a paginas-de-cada-recorrido.ts',
      ).toEqual([]);
    },
    { auto: true },
  ],
  buzon: [
    // oxlint-disable-next-line no-empty-pattern -- Playwright exige desestructurar aunque no se use nada
    async ({}, usar) => {
      const buzon = new BuzonDeCorreo();
      await buzon.abrir();
      await usar(buzon);
      await buzon.cerrar();
    },
    { auto: true },
  ],
  api: [
    async ({ buzon: _buzon }, usar) => {
      const api = new ApiDePruebas();
      try {
        await api.arrancar();
        await usar(api);
      } finally {
        await api.parar();
      }
    },
    { auto: true },
  ],
});

export const pruebaConSesion = prueba.extend<{ sesion: void }>({
  sesion: [
    async ({ api, context }, usar) => {
      await api.arrancar();
      await context.addCookies([prepararCookieDeSesion(await reutilizarOCrearCuenta())]);
      await usar();
    },
    { auto: true },
  ],
});
