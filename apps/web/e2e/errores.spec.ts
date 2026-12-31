import { expect, type Page } from '@playwright/test';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { pruebaConSesion as prueba } from './apoyo/prueba.js';
import { buscarRotulo, esperarQuieta } from './apoyo/rotulos.js';

const buscarAviso = (page: Page) => page.getByRole('alert');

function quitarWebGL() {
  HTMLCanvasElement.prototype.getContext = () => null;
}

async function perderElDibujo(page: Page, vuelveEnMs?: number) {
  await page.locator('canvas').evaluate((lienzo: HTMLCanvasElement, espera) => {
    const extension = lienzo.getContext('webgl2')?.getExtension('WEBGL_lose_context');
    if (!extension) throw new Error('No se puede simular la pérdida del dibujo');
    extension.loseContext();
    if (espera !== undefined) setTimeout(() => extension.restoreContext(), espera);
  }, vuelveEnMs);
}

prueba('una página que no existe lo dice y ofrece volver', async ({ page }) => {
  for (const direccion of ['/no-existe', '/errores', '/errores/inesperado']) {
    await page.goto(direccion);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/no existe/);
  }
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/');
  await expect(buscarRotulo(page, 'Kiro')).toBeVisible();
});

prueba(
  'pide a los buscadores que no la enseñen, en la cabecera y en la página',
  async ({ page }) => {
    const respuesta = await page.goto('/no-existe');

    expect(respuesta?.headers()['x-robots-tag']).toBe('noindex, nofollow');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow',
    );
  },
);

prueba('si la oficina no se puede cargar, sale el aviso y se recupera', async ({ page }) => {
  await page.route(/PaginaOficina.*\.js/, (ruta) => ruta.abort());
  await page.goto('/');
  await expect(page.getByText(/Se me ha caído la bandeja/)).toBeVisible();
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

  await page.unroute(/PaginaOficina.*\.js/);
  await page.getByRole('button', { name: 'Reintentar' }).click();
  await expect(buscarRotulo(page, 'Kiro')).toBeVisible();
});

for (const [width, height] of [
  [1600, 900],
  [390, 700],
] as const) {
  prueba(`sin WebGL, a ${width} × ${height} se usa la lista con el teclado`, async ({ page }) => {
    await page.addInitScript(quitarWebGL);
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(buscarAviso(page)).toContainText('no puede mostrar la vista en 3D');
    expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

    await page.getByRole('button', { name: 'Ver los departamentos' }).press('Enter');
    await expect(page.getByRole('link', { name: 'Coordinación de mi vida' })).toBeFocused();
    await page.getByRole('link', { name: 'Gastos y ahorro' }).press('Enter');
    await expect(page.getByRole('dialog')).toHaveAccessibleName('Gastos y ahorro');
    await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1');
    expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
}

prueba('si el dibujo se pierde y vuelve, la oficina queda igual y sin aviso', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 700 });
  await page.goto('/');
  await expect(buscarRotulo(page, 'Kiro')).toBeVisible();
  await esperarQuieta(page);
  await page.waitForTimeout(1000);
  const antes = await page.locator('canvas').screenshot();

  await perderElDibujo(page, 500);

  await expect
    .poll(async () => (await page.locator('canvas').screenshot()).equals(antes), {
      timeout: 15_000,
    })
    .toBe(true);
  await page.waitForTimeout(3000);
  await expect(buscarAviso(page)).toHaveCount(0);
});

prueba('si el dibujo no vuelve, sale el aviso y al reintentar se repinta', async ({ page }) => {
  await page.goto('/salud');
  await expect(buscarRotulo(page, 'Emma')).toBeVisible();
  await page.getByRole('application').focus();
  await perderElDibujo(page);

  await expect(buscarAviso(page)).toContainText('La vista en 3D se ha parado');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Reintentar' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(buscarRotulo(page, 'Emma')).toBeVisible();
  await expect(buscarAviso(page)).toHaveCount(0);
});
