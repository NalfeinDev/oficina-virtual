import { createHash } from 'node:crypto';

import { expect, type Locator, type Page } from '@playwright/test';

import { abrirConRedLenta, type Color, leerLoQueSeVe } from './apoyo/fotogramas.js';
import { prueba, pruebaConSesion } from './apoyo/prueba.js';

const MAS_CLARO_EN_OSCURO = 110;
const FONDO_DE_LA_OFICINA = [246, 239, 230];
const ENLACE = 'a'.repeat(43);

const MARGEN_EN_PIXELES = 6;

const esOscuro = (color: Color) => Math.max(...color) <= MAS_CLARO_EN_OSCURO;
const esMasClaroQueLaOficina = (color: Color) =>
  color.some((canal, posicion) => canal > FONDO_DE_LA_OFICINA[posicion]!);
const claros = (esquinas: Color[]) => [
  ...new Set(esquinas.filter((color) => !esOscuro(color)).map(String)),
];
const buscarElFundido = () =>
  document
    .getAnimations()
    .find(
      (animacion) => animacion instanceof CSSAnimation && animacion.animationName === 'aclarar',
    );
const verTitulo = (page: Page) => () =>
  expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 30_000 });

prueba.use({ colorScheme: 'dark' });
pruebaConSesion.use({ colorScheme: 'dark' });

for (const ruta of [
  '/entrar',
  '/alta',
  `/alta#${ENLACE}`,
  '/contrasena-olvidada',
  '/restablecer',
  `/restablecer#${ENLACE}`,
]) {
  prueba(`en oscuro y con la red lenta, ${ruta} nunca se ve en blanco`, async ({ page }) => {
    const esquinas = await abrirConRedLenta(page, ruta, verTitulo(page));

    expect(esquinas.length).toBeGreaterThan(4);
    expect(claros(esquinas)).toEqual([]);
  });
}

for (const ruta of ['/configuracion', '/esto-no-existe', '/esto/tampoco']) {
  pruebaConSesion(
    `en oscuro y con la red lenta, ${ruta} nunca se ve en blanco`,
    async ({ page }) => {
      const esquinas = await abrirConRedLenta(page, ruta, verTitulo(page));

      expect(esquinas.length).toBeGreaterThan(4);
      expect(claros(esquinas)).toEqual([]);
    },
  );
}

pruebaConSesion(
  'la oficina se aclara poco a poco desde el fondo oscuro, sin blanco en medio',
  async ({ page }) => {
    const esquinas = await abrirConRedLenta(page, '/', async () => {
      await expect(page.getByRole('figure', { name: /nueve zonas/ })).toBeVisible({
        timeout: 30_000,
      });
      const fundido = await page.evaluateHandle(buscarElFundido);
      await fundido.evaluate((animacion) => animacion?.finished.then(() => undefined));
    });

    expect(esquinas.length).toBeGreaterThan(4);
    expect(esquinas.filter(esMasClaroQueLaOficina)).toEqual([]);

    const fundido = await page.evaluateHandle(buscarElFundido);
    let anterior = 0;
    for (const avance of [0, 0.25, 0.5, 0.75, 1]) {
      await fundido.evaluate((animacion, parte) => {
        if (!animacion) throw new Error('La oficina no tiene fundido');
        animacion.pause();
        animacion.currentTime = Number(animacion.effect?.getComputedTiming().endTime) * parte;
      }, avance);
      const ahora = await leerLoQueSeVe(page);
      expect(ahora.filter(esMasClaroQueLaOficina)).toEqual([]);
      if (avance === 0) expect(ahora.every(esOscuro)).toBe(true);
      const masOscuro = Math.min(...ahora.flat());
      expect(masOscuro).toBeGreaterThan(anterior);
      anterior = masOscuro;
    }
    expect(anterior).toBe(Math.min(...FONDO_DE_LA_OFICINA));
  },
);

for (const [width, height] of [
  [1440, 900],
  [1280, 720],
  [390, 844],
  [390, 664],
] as const) {
  prueba(
    `a ${width}x${height}, la tarjeta de carga ya está en el sitio de la de entrar`,
    async ({ page }) => {
      await page.setViewportSize({ width, height });
      const programa = await retener(page, /assets\/index-.*\.js$/);
      const sesion = await retener(page, '**/api/acceso/sesion');
      await page.goto('/', { waitUntil: 'commit' });
      const antesDeReact = await medir(page.locator('.arranque > div'));

      programa.soltar();
      await expect(page.getByText('Abriendo la oficina…')).toBeVisible();
      const comprobando = await medir(page.locator('[data-tarjeta]'));
      sesion.soltar();
      await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
      const entrar = await medir(page.locator('[data-tarjeta]'));

      for (const lado of ['x', 'y', 'width', 'height'] as const) {
        expect(Math.abs(antesDeReact[lado] - entrar[lado]), lado).toBeLessThan(MARGEN_EN_PIXELES);
        expect(Math.abs(comprobando[lado] - entrar[lado]), lado).toBeLessThan(MARGEN_EN_PIXELES);
      }
    },
  );
}

prueba(
  'el fondo del arranque cabe en una política estricta, sin permitir estilos sueltos',
  async ({ page }) => {
    await page.route('/entrar', async (ruta) => {
      const respuesta = await ruta.fetch();
      const estilo = /<style>(.*?)<\/style>/s.exec(await respuesta.text())?.[1] ?? '';
      const huella = createHash('sha256').update(estilo).digest('base64');
      await ruta.fulfill({
        response: respuesta,
        headers: {
          ...respuesta.headers(),
          'content-security-policy': `default-src 'self'; style-src 'self' 'sha256-${huella}'`,
        },
      });
    });
    const quejas: string[] = [];
    page.on('console', (mensaje) => {
      if (mensaje.text().includes('Content Security Policy')) quejas.push(mensaje.text());
    });

    await page.goto('/entrar');
    await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();

    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(42, 47, 74)');
    expect(quejas).toEqual([]);
  },
);

async function retener(page: Page, direccion: string | RegExp) {
  const { promise: permiso, resolve: soltar } = Promise.withResolvers<void>();
  await page.route(direccion, async (ruta) => {
    await permiso;
    await ruta.continue();
  });
  return { soltar };
}

async function medir(tarjeta: Locator) {
  await expect(tarjeta).toBeVisible();
  const caja = await tarjeta.boundingBox();
  if (!caja) throw new Error('La tarjeta no está a la vista');
  return caja;
}
