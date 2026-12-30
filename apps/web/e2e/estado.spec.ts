import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';

import { prueba } from './apoyo/prueba.js';

async function buscarFallosDeAccesibilidad(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations;
}

prueba('muestra que la API responde', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('Todo funciona.')).toBeVisible();
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
});

prueba('el título y el encabezado llevan el nombre de la aplicación', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(NOMBRE_APLICACION);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(NOMBRE_APLICACION);
});

prueba('avisa si la API está caída y se recupera al reintentar', async ({ page, api }) => {
  await api.parar();
  await page.goto('/');

  await expect(page.getByRole('alert')).toContainText('No hemos podido conectar');
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

  await api.arrancar();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Reintentar' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page.getByText('Todo funciona.')).toBeVisible();
});
