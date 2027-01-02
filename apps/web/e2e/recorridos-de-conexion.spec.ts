import { expect, type Page, type Route } from '@playwright/test';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { prueba, pruebaConSesion } from './apoyo/prueba.js';
import { comprobarQueCabe } from './apoyo/tamanos.js';

const SIN_CONEXION = 'Sin conexión. Lo que ves sigue aquí.';
const TROZO_DE_CONFIGURACION = /assets\/PaginaConfiguracion-.*\.js$/;
const OTRA_VERSION = '<script type="module" src="/assets/index-otra.js"></script>';

const medirAncho = (imagen: HTMLImageElement) => imagen.naturalWidth;
const abrirConfiguracion = (page: Page) =>
  page.getByRole('link', { name: 'Configuración' }).press('Enter');

const cortar = (ruta: Route) => ruta.abort('internetdisconnected');
const esperarAQueFalleLaVersion = (page: Page) =>
  page.waitForEvent('requestfailed', (peticion) => new URL(peticion.url()).pathname === '/');

async function abrirLaOficina(page: Page) {
  await page.goto('/gastos');
  await expect(page.getByRole('figure', { name: /nueve zonas/ })).toBeVisible();
  const deReserva = page.locator('[hidden] img');
  await expect(deReserva).toHaveCount(6);
  for (const imagen of await deReserva.all()) {
    await expect.poll(() => imagen.evaluate(medirAncho)).toBeGreaterThan(0);
  }
}

pruebaConSesion(
  'sin red, Configuración enseña a Hugo; al volver, reintentar la abre sin recargar',
  async ({ page, context, browserName }) => {
    await abrirLaOficina(page);
    await page.evaluate(() => Object.assign(window, { sigueSiendoLaMisma: true }));

    await context.setOffline(true);
    await expect(page.getByText(SIN_CONEXION)).toBeVisible();
    await expect(page.locator('[data-slot=sheet-content]')).toBeVisible();
    expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
    await abrirConfiguracion(page);

    await expect(page.getByRole('heading', { level: 1 })).toContainText('No hay conexión');
    const hugo = page.getByRole('img', { name: /^Hugo/ });
    await expect.poll(() => hugo.evaluate(medirAncho)).toBeGreaterThan(0);
    await comprobarQueCabe(page);
    const haFallado = esperarAQueFalleLaVersion(page);
    await page.getByRole('button', { name: 'Reintentar' }).click();
    await haFallado;
    await expect(page.getByRole('heading', { level: 1 })).toContainText('No hay conexión');

    await context.setOffline(false);
    await page.getByRole('button', { name: 'Reintentar' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Configuración' })).toBeVisible();
    await expect(page).toHaveURL('/configuracion');
    if (browserName === 'chromium') {
      expect(await page.evaluate(() => 'sigueSiendoLaMisma' in window)).toBe(true);
    }
  },
);

pruebaConSesion(
  'si la red vuelve con el reintento a medias, Configuración se abre sola',
  async ({ page, browserName }) => {
    await abrirLaOficina(page);
    await page.evaluate(() => Object.assign(window, { sigueSiendoLaMisma: true }));
    await page.route(TROZO_DE_CONFIGURACION, cortar);
    await page.route('/', cortar);
    await abrirConfiguracion(page);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('No hay conexión');

    const { promise: haVuelto, resolve: volver } = Promise.withResolvers<void>();
    await page.route(TROZO_DE_CONFIGURACION, async (ruta) => {
      await haVuelto;
      await ruta.continue();
    });
    const haPedido = page.waitForRequest(TROZO_DE_CONFIGURACION);
    await page.getByRole('button', { name: 'Reintentar' }).click();
    await haPedido;
    await page.unroute('/');
    volver();

    await expect(page.getByRole('heading', { level: 1, name: 'Configuración' })).toBeVisible();
    await expect(page).toHaveURL('/configuracion');
    if (browserName === 'chromium') {
      expect(await page.evaluate(() => 'sigueSiendoLaMisma' in window)).toBe(true);
    }
  },
);

pruebaConSesion(
  'en la oficina avisa al cortarse y al volver, sin tocar nada',
  async ({ page, context }) => {
    await abrirLaOficina(page);

    await context.setOffline(true);
    await expect(page.getByText(SIN_CONEXION)).toBeVisible();
    await context.setOffline(false);

    await expect(page.getByText('Ya hay conexión.')).toBeVisible();
    await expect(page.locator('[data-slot=sheet-content]')).toBeVisible();
    await expect(page).toHaveURL('/gastos');
    await expect(page.getByText('Ya hay conexión.')).toBeHidden({ timeout: 8_000 });
  },
);

pruebaConSesion('si se ha publicado otra versión, recarga sola una única vez', async ({ page }) => {
  await abrirLaOficina(page);
  let cargas = 0;
  page.on('load', () => {
    cargas += 1;
  });
  await page.route(TROZO_DE_CONFIGURACION, (ruta) => ruta.fulfill({ status: 404 }));
  await page.route('/', (ruta) =>
    ruta.request().resourceType() === 'fetch'
      ? ruta.fulfill({ contentType: 'text/html', body: OTRA_VERSION })
      : ruta.continue(),
  );

  await abrirConfiguracion(page);

  await expect(page.getByRole('button', { name: 'Reintentar' })).toBeVisible();
  expect(cargas).toBe(1);
});

prueba(
  'si la ilustración no llega, la tarjeta se recoloca y su texto solo se oye',
  async ({ page }) => {
    await page.route(/clara-rota|retratos\/|\/clara-\d/, (ruta) => ruta.abort());
    await page.goto('/alta');

    const sustituta = page.getByRole('img', { name: /^Clara/ });
    await expect.poll(async () => (await sustituta.boundingBox())?.width).toBeLessThanOrEqual(1);
    const tarjeta = await page.locator('[data-tarjeta]').boundingBox();
    const frase = await page.getByText(/le falta un trozo, y no/).boundingBox();
    if (!tarjeta || !frase) throw new Error('Falta la tarjeta o la frase');
    const hueco = frase.y - tarjeta.y;
    expect(hueco).toBeGreaterThan(16);
    expect(hueco).toBeLessThan(64);
    await comprobarQueCabe(page);
    expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
  },
);

prueba('sin el personaje de la entrada, la tarjeta queda centrada', async ({ page }) => {
  await page.route(/kiro-/, (ruta) => ruta.abort());
  await page.goto('/entrar');
  await expect(page.locator('[data-sin-ilustracion]').first()).toBeAttached();

  const tarjeta = await page.locator('[data-tarjeta]').boundingBox();
  const alto = page.viewportSize()?.height ?? 0;
  if (!tarjeta) throw new Error('Falta la tarjeta');
  expect(Math.abs(tarjeta.y - (alto - tarjeta.y - tarjeta.height))).toBeLessThan(4);
});
