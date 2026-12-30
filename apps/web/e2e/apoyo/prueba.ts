import { test as pruebaBase } from '@playwright/test';

import { ApiDePruebas } from './api.js';

/** Cada prueba empieza con su propia API en marcha, y al acabar se para aunque falle. */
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
