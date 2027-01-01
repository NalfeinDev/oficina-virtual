import { expect, type Page } from '@playwright/test';

import { prueba } from './apoyo/prueba.js';
import { comprobarQueCabe } from './apoyo/tamanos.js';

const buscarEscena = (page: Page) => page.getByRole('img');
const medirAncho = (imagen: HTMLImageElement) => imagen.naturalWidth;

function irSinRecargar(page: Page, direccion: string) {
  return page.evaluate((destino) => {
    history.pushState(null, '', destino);
    dispatchEvent(new PopStateEvent('popstate'));
  }, direccion);
}

prueba('sin red se ve la escena de Hugo, que ya estaba cargada', async ({ page, context }) => {
  await page.goto('/entrar');
  const precargada = page.locator('[hidden] img').first();
  await expect.poll(() => precargada.evaluate(medirAncho)).toBeGreaterThan(0);

  await context.setOffline(true);
  await irSinRecargar(page, '/gastos');

  await expect(page.getByRole('heading', { level: 1 })).toContainText('No hay conexión');
  await expect(buscarEscena(page)).toHaveAccessibleName(/^Hugo/);
  await expect.poll(() => buscarEscena(page).evaluate(medirAncho)).toBeGreaterThan(0);
  await comprobarQueCabe(page);
});

prueba('la imagen tarda, pero el mensaje y el botón no, y nada se mueve', async ({ page }) => {
  const { promise: permiso, resolve: soltar } = Promise.withResolvers<void>();
  await page.route(/clara-rota/, async (ruta) => {
    await permiso;
    await ruta.continue();
  });
  await page.goto('/alta', { waitUntil: 'commit' });
  const boton = page.getByRole('button', { name: 'Ir a entrar' });
  await expect(boton).toBeVisible();
  await expect(page.getByText(/le falta un trozo, y no/)).toBeVisible();
  for (const peso of [400, 700, 800]) {
    await expect
      .poll(() => page.evaluate((p) => document.fonts.check(`${p} 16px Nunito`), peso))
      .toBe(true);
  }
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((animacion) => animacion.finished)),
  );
  const antes = await boton.boundingBox();

  soltar();

  await expect.poll(() => buscarEscena(page).evaluate(medirAncho)).toBeGreaterThan(0);
  expect(await boton.boundingBox()).toEqual(antes);
});
