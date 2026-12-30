import { expect, type Page } from '@playwright/test';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { prueba } from './apoyo/prueba.js';

const JUNTO_A_KIRO = { x: 640, y: 480 };

function buscarRotulo(page: Page, avatar: string) {
  return page
    .locator('figure [aria-hidden] > div')
    .filter({ has: page.getByText(avatar, { exact: true }) });
}

async function medir(page: Page, avatar: string) {
  const caja = await buscarRotulo(page, avatar).boundingBox();
  if (!caja) throw new Error(`El rótulo de ${avatar} no está`);
  return { x: caja.x + caja.width / 2, y: caja.y + caja.height };
}

async function esperarQuieta(page: Page) {
  let anterior = '';
  await expect
    .poll(async () => {
      const ahora = await medir(page, 'Kiro').then(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`);
      const estaQuieta = ahora === anterior;
      anterior = ahora;
      return estaQuieta;
    })
    .toBe(true);
}

async function arrastrar(page: Page, boton: 'left' | 'right', x: number, y: number) {
  await page.mouse.move(JUNTO_A_KIRO.x, JUNTO_A_KIRO.y);
  await page.mouse.down({ button: boton });
  await page.mouse.move(JUNTO_A_KIRO.x + x, JUNTO_A_KIRO.y + y, { steps: 5 });
  await page.mouse.up({ button: boton });
  await esperarQuieta(page);
}

prueba.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Departamentos' }).click();
  await expect(buscarRotulo(page, 'Kiro')).toBeVisible();
  await esperarQuieta(page);
});

prueba('acercar, desplazar, girar y volver a la vista completa', async ({ page }) => {
  const alAbrir = await medir(page, 'Kiro');
  await page.mouse.move(JUNTO_A_KIRO.x, JUNTO_A_KIRO.y);
  for (let i = 0; i < 8; i++) await page.mouse.wheel(0, -120);
  await esperarQuieta(page);
  await expect(buscarRotulo(page, 'Emma')).toBeHidden();

  const deCerca = await medir(page, 'Kiro');
  await arrastrar(page, 'left', 90, -70);
  const desplazado = await medir(page, 'Kiro');
  expect(desplazado.x - deCerca.x).toBeCloseTo(90, 0);
  expect(desplazado.y - deCerca.y).toBeCloseTo(-70, 0);

  await arrastrar(page, 'right', 150, 0);
  expect(await medir(page, 'Kiro')).not.toEqual(desplazado);

  await page.getByRole('button', { name: 'Ver toda la oficina' }).click();
  await expect(buscarRotulo(page, 'Emma')).toBeVisible();
  await esperarQuieta(page);
  const alVolver = await medir(page, 'Kiro');
  expect(alVolver.x).toBeCloseTo(alAbrir.x, 0);
  expect(alVolver.y).toBeCloseTo(alAbrir.y, 0);
});

prueba('al pararse la cámara, la escena deja de pintar', async ({ page }) => {
  await page.mouse.move(JUNTO_A_KIRO.x, JUNTO_A_KIRO.y);
  await page.mouse.wheel(0, -300);
  await esperarQuieta(page);
  const contarPintados = () =>
    page.evaluate(async () => {
      let pintados = 0;
      const rotulo = document.querySelector('figure [aria-hidden] > div');
      if (!rotulo) return NaN;
      const observador = new MutationObserver(() => (pintados += 1));
      observador.observe(rotulo, { attributes: true });
      await new Promise((seguir) => setTimeout(seguir, 300));
      observador.disconnect();
      return pintados;
    });

  await expect.poll(contarPintados).toBe(0);
});

prueba('Ctrl y rueda acercan la cámara y no la página', async ({ page }) => {
  const antes = await medir(page, 'Emma');
  await page.mouse.move(JUNTO_A_KIRO.x, JUNTO_A_KIRO.y);
  await page.keyboard.down('Control');
  await page.mouse.wheel(0, -50);
  await page.keyboard.up('Control');
  await esperarQuieta(page);

  expect((await medir(page, 'Emma')).y).toBeGreaterThan(antes.y);
  expect(await page.evaluate(() => [innerWidth, visualViewport?.scale])).toEqual([1440, 1]);
});

prueba('con movimiento reducido, la cámara llega de golpe', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.move(JUNTO_A_KIRO.x, JUNTO_A_KIRO.y);
  await page.evaluate(() => {
    const rotulo = document.querySelector('figure [aria-hidden] > div');
    const posiciones = new Set<string>();
    if (!(rotulo instanceof HTMLElement)) return;
    new MutationObserver(() => {
      posiciones.add(rotulo.style.transform);
      document.body.dataset['posiciones'] = String(posiciones.size);
    }).observe(rotulo, { attributes: true });
  });
  await page.mouse.wheel(0, -300);
  await esperarQuieta(page);
  const alAcercar = Number(await page.locator('body').getAttribute('data-posiciones'));

  expect(alAcercar).toBeGreaterThan(0);
  expect(alAcercar).toBeLessThanOrEqual(3);

  await page.getByRole('button', { name: 'Ver toda la oficina' }).click();
  await expect(buscarRotulo(page, 'Emma')).toBeVisible();
});

prueba('el medidor de fps no llega a la versión publicada', async ({ page }) => {
  await page.goto('/?fps');
  await expect(buscarRotulo(page, 'Kiro')).toBeVisible();

  await expect(page.getByLabel('Rendimiento')).toBeHidden();
});

prueba('solo con el teclado: acercar, desplazar, girar y volver', async ({ page }) => {
  const alAbrir = await medir(page, 'Kiro');
  await page.keyboard.press('Tab');
  const escena = page.getByRole('application', { name: 'Cámara de la oficina' });
  await expect(escena).toBeFocused();
  const marco = await escena.evaluate((zona) => getComputedStyle(zona, '::after').outlineStyle);
  expect(marco).toBe('solid');

  await page.keyboard.press('+', { delay: 600 });
  await esperarQuieta(page);
  const deCerca = await medir(page, 'Kiro');
  await page.keyboard.press('ArrowRight', { delay: 100 });
  await esperarQuieta(page);
  const desplazado = await medir(page, 'Kiro');
  expect(desplazado.x).toBeLessThan(deCerca.x - 20);
  expect(desplazado.y).toBeCloseTo(deCerca.y, 0);

  await page.keyboard.press('Shift+ArrowRight', { delay: 200 });
  await esperarQuieta(page);
  expect(await medir(page, 'Kiro')).not.toEqual(desplazado);

  await page.keyboard.press('Home');
  await expect(buscarRotulo(page, 'Emma')).toBeVisible();
  await esperarQuieta(page);
  const alVolver = await medir(page, 'Kiro');
  expect(alVolver.x).toBeCloseTo(alAbrir.x, 0);
  expect(alVolver.y).toBeCloseTo(alAbrir.y, 0);
});

prueba('las teclas no hacen nada si el foco no está en la oficina', async ({ page }) => {
  const antes = await medir(page, 'Kiro');
  await page.getByRole('button', { name: 'Teclas' }).focus();
  await page.keyboard.press('+', { delay: 300 });
  await esperarQuieta(page);

  expect(await medir(page, 'Kiro')).toEqual(antes);
});

prueba('la ayuda de las teclas se abre con el teclado y se cierra con Esc', async ({ page }) => {
  const boton = page.getByRole('button', { name: 'Teclas' });
  const ayuda = page.getByText('Mayús + ← o →');
  await expect(ayuda).toBeHidden();
  await boton.focus();
  await page.keyboard.press('Enter');
  await expect(ayuda).toBeVisible();
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

  await page.keyboard.press('Escape');
  await expect(ayuda).toBeHidden();
  await expect(boton).toBeFocused();
});
