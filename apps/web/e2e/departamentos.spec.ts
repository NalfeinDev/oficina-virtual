import { expect, type Page } from '@playwright/test';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { prueba } from './apoyo/prueba.js';

const buscarRotulo = (page: Page, avatar: string) =>
  page
    .locator('figure [aria-hidden] > div')
    .filter({ has: page.getByText(avatar, { exact: true }) });

async function medirCentro(page: Page, avatar: string) {
  const caja = await buscarRotulo(page, avatar).boundingBox();
  if (!caja) throw new Error(`El rótulo de ${avatar} no está`);
  return { x: caja.x + caja.width / 2, y: caja.y + caja.height / 2 };
}

const buscarElegido = (page: Page) => page.locator('a[aria-current="page"]');

prueba.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');
  await expect(buscarRotulo(page, 'Kiro')).toBeVisible();
});

prueba('clic en un rótulo, atrás, adelante y Esc', async ({ page }) => {
  const alAbrir = await medirCentro(page, 'Leo');
  await page.mouse.click(alAbrir.x, alAbrir.y);
  await expect(page).toHaveURL('/gastos');
  await expect(buscarElegido(page)).toHaveText('Gastos y ahorro');
  await expect(buscarRotulo(page, 'Vera')).toBeHidden();

  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(buscarRotulo(page, 'Vera')).toBeVisible();
  await page.goForward();
  await expect(buscarElegido(page)).toHaveText('Gastos y ahorro');

  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/');
  await expect(buscarElegido(page)).toHaveCount(0);
  await expect(buscarRotulo(page, 'Vera')).toBeVisible();
});

prueba('sobre una zona sale la mano; arrastrarla no la elige', async ({ page }) => {
  const lienzo = page.locator('canvas');
  const { x, y } = await medirCentro(page, 'Emma');
  await page.mouse.move(x, y - 60);
  await expect(lienzo).toHaveCSS('cursor', 'pointer');

  await page.mouse.down();
  await page.mouse.move(x + 80, y - 60, { steps: 4 });
  await expect(lienzo).toHaveCSS('cursor', 'grabbing');
  await page.mouse.move(x, y - 60, { steps: 4 });
  await page.mouse.up();
  await expect(page).toHaveURL('/');

  const cafeteria = await medirCentro(page, 'Cafetería');
  await page.mouse.move(cafeteria.x, cafeteria.y);
  await expect(lienzo).toHaveCSS('cursor', 'grab');
  await page.mouse.click(cafeteria.x, cafeteria.y);
  await expect(page).toHaveURL('/');
});

prueba('la lista se maneja con el teclado y no tapa la oficina', async ({ page }) => {
  const lista = page.getByRole('navigation', { name: 'Departamentos' });
  const cajaDeLaLista = await lista.boundingBox();
  const cajaDeVera = await buscarRotulo(page, 'Vera').boundingBox();
  expect(cajaDeVera?.x).toBeGreaterThan((cajaDeLaLista?.x ?? NaN) + (cajaDeLaLista?.width ?? NaN));

  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/salud');
  await expect(buscarElegido(page)).toBeFocused();
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

  await page.getByRole('button', { name: 'Departamentos' }).press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('application', { name: 'Cámara de la oficina' })).toBeFocused();
});

prueba('una dirección directa lleva a su zona, y una que no existe avisa', async ({ page }) => {
  await page.goto('/mascota');
  await expect(buscarElegido(page)).toHaveText('Pluto y planes');
  await expect(buscarRotulo(page, 'Vera')).toBeHidden();
  await expect(buscarRotulo(page, 'Milo')).toBeVisible();

  await page.goto('/no-existe');
  await expect(page).toHaveURL('/');
  await expect(page.getByText(/Esa dirección no existe/)).toBeVisible();
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
});
