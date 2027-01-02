import { expect, type Page } from '@playwright/test';

import { prueba } from './apoyo/prueba.js';

const buscarPostura = (page: Page, nombre: string) => page.locator(`img[src*="${nombre}"]`);
const campoContrasena = (page: Page) => page.getByLabel('Contraseña', { exact: true });
const botonEntrar = (page: Page) => page.getByRole('button', { name: 'Entrar' });

async function comprobarQueMira(page: Page, mira: boolean) {
  await expect(buscarPostura(page, 'kiro-asomado')).toHaveCSS('opacity', mira ? '1' : '0');
  await expect(buscarPostura(page, 'kiro-sinmirar')).toHaveCSS('opacity', mira ? '0' : '1');
}

async function medir(page: Page) {
  const kiro = await buscarPostura(page, 'kiro-asomado').boundingBox();
  const sinMirar = await buscarPostura(page, 'kiro-sinmirar').boundingBox();
  const tarjeta = await page.locator('[data-tarjeta]').boundingBox();
  if (!tarjeta) throw new Error('Falta la tarjeta');
  return { kiro, sinMirar, tarjeta };
}

prueba('Kiro no mira la contraseña, tampoco al verla, y vuelve al salir', async ({ page }) => {
  await page.goto('/entrar');
  for (const nombre of ['kiro-asomado', 'kiro-sinmirar']) {
    await expect
      .poll(() =>
        buscarPostura(page, nombre).evaluate((imagen: HTMLImageElement) => imagen.naturalWidth),
      )
      .toBeGreaterThan(0);
  }
  await comprobarQueMira(page, true);

  await campoContrasena(page).click();
  await comprobarQueMira(page, false);
  await page.getByRole('button', { name: 'Ver la contraseña' }).click();
  await expect(campoContrasena(page)).toBeFocused();
  await expect(campoContrasena(page)).toHaveAttribute('type', 'text');
  await comprobarQueMira(page, false);

  await page.getByLabel('Correo').click();
  await comprobarQueMira(page, true);
});

for (const [width, height, ancho] of [
  [1440, 900, 240],
  [390, 844, 190],
] as const) {
  prueba(
    `a ${width} × ${height}, Kiro se apoya en el borde y todo va centrado`,
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height });
      await page.goto('/entrar');
      await expect(botonEntrar(page)).toBeVisible();
      const { kiro, sinMirar, tarjeta } = await medir(page);
      if (!kiro) throw new Error('Falta Kiro');

      expect(sinMirar).toEqual(kiro);
      expect(kiro.width).toBeCloseTo(ancho, 0);
      expect((tarjeta.y - kiro.y) / kiro.height).toBeCloseTo(0.92, 2);
      expect(kiro.x + kiro.width / 2).toBeCloseTo(width / 2, 0);
      expect(kiro.y).toBeCloseTo(height - tarjeta.y - tarjeta.height, 0);
    },
  );
}

prueba(
  'en ordenador, si falta alto, Kiro se encoge o se va, y el formulario sigue a la vista',
  async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 600 });
    await page.goto('/entrar');
    await expect(botonEntrar(page)).toBeInViewport({ ratio: 1 });
    const { kiro } = await medir(page);
    expect(kiro?.width).toBeGreaterThan(100);
    expect(kiro?.width).toBeLessThan(190);

    await page.setViewportSize({ width: 800, height: 460 });
    await campoContrasena(page).focus();
    await expect(buscarPostura(page, 'kiro-sinmirar')).toBeHidden();
    for (const parte of [page.getByLabel('Correo'), campoContrasena(page), botonEntrar(page)]) {
      await expect(parte).toBeInViewport({ ratio: 1 });
    }
  },
);

prueba(
  'en el móvil, aunque falte alto, Kiro no encoge: se desplaza la página',
  async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 460 });
    await page.goto('/entrar');
    await expect(botonEntrar(page)).toBeVisible();
    const { kiro } = await medir(page);
    expect(kiro?.width).toBeCloseTo(190, 0);

    await botonEntrar(page).scrollIntoViewIfNeeded();

    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
    await expect(botonEntrar(page)).toBeInViewport({ ratio: 1 });
  },
);

prueba('si las imágenes tardan, se puede escribir y nada se mueve', async ({ page }) => {
  const { promise: permiso, resolve: soltar } = Promise.withResolvers<void>();
  await page.route(/kiro-/, async (ruta) => {
    await permiso;
    await ruta.continue();
  });
  await page.goto('/entrar', { waitUntil: 'commit' });
  await page.getByLabel('Correo').fill('vera@ejemplo.test');
  await expect.poll(() => page.evaluate(() => document.fonts.check('800 16px Nunito'))).toBe(true);
  const antes = await botonEntrar(page).boundingBox();

  soltar();

  await expect
    .poll(() =>
      buscarPostura(page, 'kiro-asomado').evaluate((i: HTMLImageElement) => i.naturalWidth),
    )
    .toBeGreaterThan(0);
  expect(await botonEntrar(page).boundingBox()).toEqual(antes);
});

prueba('con menos movimiento, el cambio es directo', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/entrar');

  await expect(buscarPostura(page, 'kiro-asomado')).toHaveCSS('transition-property', 'none');
  await expect(page.locator('[data-respiracion]')).toHaveCSS('animation-name', 'none');
  const fotogramas = await grabarElGesto(page, [CONTRASENA], 0);
  expect(fotogramas.every(({ altura }) => altura === 0)).toBe(true);
  await comprobarQueMira(page, false);
});

interface Fotograma {
  msDesdeElUltimoFoco: number;
  altura: number;
  opacidades: number[];
  boton: number;
}

async function grabarElGesto(page: Page, pasos: string[], pausaEnMs: number) {
  return page.evaluate(
    async ([ids, pausa]) => {
      const gesto = document.querySelector('[data-gesto]');
      const boton = document.querySelector('button[type=submit]');
      if (!gesto || !boton) throw new Error('Falta Kiro o el botón');
      const posturas = [...gesto.querySelectorAll('img')];
      const fotogramas: Fotograma[] = [];
      const inicio = performance.now();
      const pendientes = [...ids];
      let ultimoFoco = inicio;
      while (pendientes.length > 0 || performance.now() - ultimoFoco < 1500) {
        const ms = performance.now() - inicio;
        if (pendientes[0] && ms >= (ids.length - pendientes.length) * pausa) {
          document.querySelector<HTMLElement>(pendientes.shift() ?? '')?.focus();
          ultimoFoco = performance.now();
        }
        await new Promise(requestAnimationFrame);
        fotogramas.push({
          msDesdeElUltimoFoco: performance.now() - ultimoFoco,
          altura: new DOMMatrix(getComputedStyle(gesto).transform).f,
          opacidades: posturas.map((postura) => Number(getComputedStyle(postura).opacity)),
          boton: boton.getBoundingClientRect().top,
        });
      }
      return fotogramas;
    },
    [pasos, pausaEnMs] as const,
  );
}

const CORREO = '[name=correo]';
const CONTRASENA = '[name=contrasena]';

prueba(
  'el gesto baja, rebota y se asienta, sin transparencias ni mover el formulario',
  async ({ page }) => {
    await page.goto('/entrar');
    await expect(botonEntrar(page)).toBeVisible();

    for (const campo of [CONTRASENA, CORREO]) {
      const fotogramas = await grabarElGesto(page, [campo], 0);
      const alturas = fotogramas.map(({ altura }) => altura);

      expect(Math.max(...alturas)).toBeGreaterThan(8);
      expect(Math.max(...alturas)).toBeLessThanOrEqual(14);
      expect(Math.min(...alturas)).toBeLessThan(0);
      expect(alturas.at(-1)).toBe(0);
      for (const { opacidades } of fotogramas) expect(Math.max(...opacidades)).toBe(1);
      expect(new Set(fotogramas.map(({ boton }) => boton)).size).toBe(1);
    }
  },
);

prueba(
  'si se entra y se sale rápido, acaba mirando y sin quedar nada en cola',
  async ({ page }) => {
    await page.goto('/entrar');
    await expect(botonEntrar(page)).toBeVisible();

    const fotogramas = await grabarElGesto(
      page,
      [CONTRASENA, CORREO, CONTRASENA, CORREO, CONTRASENA, CORREO],
      100,
    );

    for (const { opacidades } of fotogramas) expect(Math.max(...opacidades)).toBe(1);
    const yaQuietos = fotogramas.filter(({ msDesdeElUltimoFoco }) => msDesdeElUltimoFoco > 750);
    expect(yaQuietos.length).toBeGreaterThan(0);
    expect(yaQuietos.every(({ altura }) => altura === 0)).toBe(true);
    await comprobarQueMira(page, true);
  },
);
