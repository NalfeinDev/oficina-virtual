import { test as pruebaBase } from '@playwright/test';

import { ApiDePruebas } from './api.js';
import { prepararCookieDeSesion, reutilizarOCrearCuenta } from './cuenta.js';

export const prueba = pruebaBase.extend<{ api: ApiDePruebas }>({
  api: [
    // oxlint-disable-next-line no-empty-pattern -- Playwright exige desestructurar aunque no se use nada
    async ({}, usar) => {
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
