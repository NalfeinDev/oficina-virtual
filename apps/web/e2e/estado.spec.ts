import { expect } from '@playwright/test';
import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { prueba } from './apoyo/prueba.js';

prueba('muestra que la API responde', async ({ page }) => {
  await page.goto('/estado');

  await expect(page.getByText('Todo funciona.')).toBeVisible();
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
});

prueba('el título y el encabezado llevan el nombre de la aplicación', async ({ page }) => {
  await page.goto('/estado');

  await expect(page).toHaveTitle(NOMBRE_APLICACION);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(NOMBRE_APLICACION);
});

prueba('avisa si la API está caída y se recupera al reintentar', async ({ page, api }) => {
  await api.parar();
  await page.goto('/estado');

  await expect(page.getByRole('alert')).toContainText('No hay conexión con la oficina');
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

  await api.arrancar();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Reintentar' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page.getByText('Todo funciona.')).toBeVisible();
});

prueba('la web compilada lleva React Compiler', async ({ page }) => {
  const [respuesta] = await Promise.all([
    page.waitForResponse(/assets\/index-.*\.js$/),
    page.goto('/estado'),
  ]);

  expect(await respuesta.text()).toContain('react.memo_cache_sentinel');
});
