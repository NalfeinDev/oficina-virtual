import { expect, type Page } from '@playwright/test';
import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';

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
