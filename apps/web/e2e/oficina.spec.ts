import { expect, type Page } from '@playwright/test';
import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';

import { FICHAS_DE_DEPARTAMENTOS } from '../src/compartido/departamentos/departamentos.js';
import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { prueba } from './apoyo/prueba.js';

function leerColoresPublicados(page: Page) {
  return page.evaluate((ids) => {
    const estilos = getComputedStyle(document.documentElement);
    return ids.map((id) => estilos.getPropertyValue(`--color-departamento-${id}`).trim());
  }, DEPARTAMENTOS);
}

prueba('la oficina se abre sin errores y ocupa la ventana', async ({ page }) => {
  const errores: string[] = [];
  page.on('pageerror', (error) => errores.push(error.message));
  page.on('console', (mensaje) => {
    if (mensaje.type() === 'error') errores.push(mensaje.text());
  });
  await page.goto('/');

  const oficina = page.getByRole('figure', { name: /nueve zonas/ });
  await expect(oficina.locator('canvas')).toBeVisible();
  expect(await oficina.boundingBox()).toMatchObject(page.viewportSize() ?? {});
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
  expect(errores).toEqual([]);
});

prueba('los nueve colores llegan a la web compilada, en hexadecimal', async ({ page }) => {
  await page.goto('/');
  const colores = await leerColoresPublicados(page);

  expect(new Set(colores).size).toBe(9);
  for (const color of colores) expect(color).toMatch(/^#[\da-f]{6}$/i);
});

/** Las medidas máximas son las de `formato-de-rotulo.ts`, que comprueba que caben en su zona. */
const ROTULO_COMPLETO = { ancho: 164, alto: 40 };
const ROTULO_CORTO = { ancho: 60, alto: 24 };
const VENTANAS = [
  { width: 1280, height: 720, maximo: ROTULO_COMPLETO },
  { width: 1440, height: 900, maximo: ROTULO_COMPLETO },
  { width: 700, height: 900, maximo: ROTULO_CORTO },
];

async function medirRotulos(page: Page) {
  const avatares = Object.values(FICHAS_DE_DEPARTAMENTOS).map(({ avatar }) => avatar);
  return Promise.all(
    avatares.map(async (avatar) => {
      const rotulo = page
        .locator('figure [aria-hidden] > div')
        .filter({ has: page.getByText(avatar, { exact: true }) });
      await expect(rotulo).toBeVisible();
      const caja = await rotulo.boundingBox();
      if (!caja) throw new Error(`El rótulo de ${avatar} no se ve`);
      return caja;
    }),
  );
}

for (const { maximo, ...ventana } of VENTANAS) {
  prueba(`los rótulos no se tapan en ${ventana.width} × ${ventana.height}`, async ({ page }) => {
    await page.setViewportSize(ventana);
    await page.goto('/');
    const rotulos = await medirRotulos(page);

    for (const [indice, uno] of rotulos.entries()) {
      expect(uno.width).toBeLessThanOrEqual(maximo.ancho);
      expect(uno.height).toBeLessThanOrEqual(maximo.alto);
      for (const otro of rotulos.slice(indice + 1)) {
        const seTapan =
          Math.abs(uno.x + uno.width / 2 - otro.x - otro.width / 2) <
            (uno.width + otro.width) / 2 &&
          Math.abs(uno.y + uno.height / 2 - otro.y - otro.height / 2) <
            (uno.height + otro.height) / 2;
        expect(seTapan).toBe(false);
      }
    }
  });
}
