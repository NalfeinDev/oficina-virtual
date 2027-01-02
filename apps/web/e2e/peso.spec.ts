import { brotliCompressSync, constants } from 'node:zlib';

import { expect, type Page, type Response } from '@playwright/test';

import { prueba, pruebaConSesion } from './apoyo/prueba.js';

const KB = 1024;
const MAXIMO_DE_LA_ENTRADA = 330;
const MAXIMO_DE_LA_OFICINA = 600;
const SE_COMPRIME = /javascript|css|html|json/;
const DE_RESERVA = '[hidden] img';
const COMO_EN_PRODUCCION = { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } };

const TAMANIOS = [
  ['ordenador', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }],
  ['móvil', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 }],
] as const;

async function pesar(respuesta: Response): Promise<number> {
  const cuerpo = await respuesta.body();
  const tipo = respuesta.headers()['content-type'] ?? '';
  return (SE_COMPRIME.test(tipo) ? brotliCompressSync(cuerpo, COMO_EN_PRODUCCION) : cuerpo).length;
}

async function pesarLaCarga(page: Page, ruta: string, esperar: () => Promise<void>) {
  const recibidas: Response[] = [];
  page.on('response', (respuesta) => recibidas.push(respuesta));
  await page.goto(ruta);
  await esperar();
  await expect(page.locator(DE_RESERVA)).toHaveCount(6);
  await page.waitForLoadState('networkidle');

  const deReserva = await page
    .locator(DE_RESERVA)
    .evaluateAll((imagenes) =>
      imagenes.flatMap((imagen) => (imagen instanceof HTMLImageElement ? imagen.currentSrc : [])),
    );
  const contadas = recibidas.filter(
    (respuesta) => respuesta.ok() && !deReserva.includes(respuesta.url()),
  );
  const pesos = await Promise.all(contadas.map(pesar));
  return {
    kilobytes: Math.round(pesos.reduce((suma, peso) => suma + peso, 0) / KB),
    direcciones: contadas.map((respuesta) => respuesta.url()),
  };
}

for (const [equipo, pantalla] of TAMANIOS) {
  prueba.describe(`en ${equipo}`, () => {
    prueba.use(pantalla);

    prueba('la entrada no pasa de su peso, y trae la oficina al escribir', async ({ page }) => {
      const { kilobytes, direcciones } = await pesarLaCarga(page, '/entrar', () =>
        expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible(),
      );

      expect(kilobytes).toBeLessThanOrEqual(MAXIMO_DE_LA_ENTRADA);
      expect(direcciones.join()).not.toContain('PaginaOficina');

      const oficina = page.waitForResponse(/PaginaOficina-.*\.js$/);
      await page.getByLabel('Correo').press('v');
      expect((await oficina).ok()).toBe(true);
    });
  });

  pruebaConSesion.describe(`en ${equipo}`, () => {
    pruebaConSesion.use(pantalla);

    pruebaConSesion('la oficina no pasa de su peso', async ({ page }) => {
      const { kilobytes } = await pesarLaCarga(page, '/', () =>
        expect(page.getByRole('figure', { name: /nueve zonas/ })).toBeVisible(),
      );

      expect(kilobytes).toBeLessThanOrEqual(MAXIMO_DE_LA_OFICINA);
    });
  });
}
