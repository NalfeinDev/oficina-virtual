import { expect, type Page } from '@playwright/test';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { pruebaConSesion as prueba } from './apoyo/prueba.js';

const buscarPersonaje = (page: Page) => page.getByRole('img', { name: /^Milo/ });
const buscarTarjeta = (page: Page) => page.locator('[data-tarjeta]');

async function abrir(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.goto('/no-existe');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((animacion) => animacion.finished)),
  );
}

async function medir(page: Page) {
  const personaje = await buscarPersonaje(page).boundingBox();
  const tarjeta = await buscarTarjeta(page).boundingBox();
  if (!personaje || !tarjeta) throw new Error('Falta el personaje o la tarjeta');
  return { personaje, tarjeta };
}

for (const [width, height] of [
  [1440, 900],
  [1440, 560],
  [390, 844],
  [390, 664],
  [360, 600],
] as const) {
  prueba(
    `en ${width} × ${height} cabe entera, centrada y con medio Milo fuera`,
    async ({ page }) => {
      await abrir(page, width, height);
      const { personaje, tarjeta } = await medir(page);
      const main = page.getByRole('main');

      expect(await main.evaluate((e) => e.scrollHeight - e.clientHeight)).toBe(0);
      expect(tarjeta.y - personaje.y).toBeCloseTo(personaje.height / 2, 0);
      expect(personaje.y).toBeCloseTo(height - (tarjeta.y + tarjeta.height), 0);
      expect(personaje.height).toBeGreaterThan(100);
      await expect(page.getByRole('button', { name: 'Volver a la oficina' })).toBeInViewport({
        ratio: 1,
      });
    },
  );
}

prueba('si falta alto se encoge Milo, no el texto ni el botón', async ({ page }) => {
  const medirLoDemas = async () => ({
    letra: await page.getByText(/He mirado/).evaluate((e) => getComputedStyle(e).fontSize),
    boton: (await page.getByRole('button').boundingBox())?.height,
  });
  await abrir(page, 1440, 900);
  const [alta, conAlto] = [await medir(page), await medirLoDemas()];
  await abrir(page, 1440, 560);

  expect((await medir(page)).personaje.height).toBeLessThan(alta.personaje.height);
  expect(await medirLoDemas()).toEqual(conAlto);
});

for (const height of [900, 560]) {
  prueba(`en ordenador, a ${height} de alto queda aire por encima`, async ({ page }) => {
    await abrir(page, 1440, height);

    expect((await medir(page)).personaje.y).toBeGreaterThanOrEqual(40);
  });
}

for (const [width, margen] of [
  [1440, 40],
  [390, 24],
] as const) {
  prueba(
    `a ${width} de ancho, la tarjeta deja abajo lo mismo que a los lados`,
    async ({ page }) => {
      await abrir(page, width, 844);
      const { tarjeta } = await medir(page);
      const boton = await page.getByRole('button').boundingBox();
      if (!boton) throw new Error('Falta el botón');

      expect(tarjeta.y + tarjeta.height - boton.y - boton.height).toBeCloseTo(margen, 0);
    },
  );
}

prueba('en oscuro cambia el tema y sigue siendo accesible', async ({ page }) => {
  await abrir(page, 1440, 900);
  const leerColor = () => page.getByRole('main').evaluate((e) => getComputedStyle(e).color);
  const enClaro = await leerColor();
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

  await page.emulateMedia({ colorScheme: 'dark' });

  expect(await leerColor()).not.toBe(enClaro);
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
});

prueba('si se pide menos transparencia, la tarjeta es opaca', async ({ page }) => {
  await abrir(page, 1440, 900);
  await expect(buscarTarjeta(page)).toHaveCSS('backdrop-filter', /blur/);

  const sesion = await page.context().newCDPSession(page);
  await sesion.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
  });

  await expect(buscarTarjeta(page)).toHaveCSS('backdrop-filter', 'none');
  await expect(buscarTarjeta(page)).toHaveCSS('background-color', 'rgb(255, 253, 249)');
});

prueba(
  'la entrada dura menos de medio segundo, y nada si se pide menos movimiento',
  async ({ page }) => {
    const medirAnimaciones = () =>
      page.evaluate(() =>
        document.getAnimations().map(({ effect }) => Number(effect?.getComputedTiming().endTime)),
      );
    await page.route(/milo-perdido/, () => {});
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => {
      addEventListener('animationstart', () => {
        for (const animacion of document.getAnimations()) animacion.pause();
      });
    });
    await page.goto('/no-existe', { waitUntil: 'commit' });
    await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
    await expect.poll(async () => (await medirAnimaciones()).length).toBeGreaterThan(0);
    expect(Math.max(...(await medirAnimaciones()))).toBeLessThan(500);

    await page.emulateMedia({ reducedMotion: 'reduce' });

    expect(await medirAnimaciones()).toEqual([]);
    await page.getByRole('button', { name: 'Volver a la oficina' }).click({ trial: true });
  },
);
