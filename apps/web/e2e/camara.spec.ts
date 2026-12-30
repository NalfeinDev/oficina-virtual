import { expect, type Page } from '@playwright/test';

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

function esperarUnFotograma(page: Page) {
  return page.evaluate(
    () =>
      new Promise((seguir) => {
        requestAnimationFrame(() => requestAnimationFrame(seguir));
      }),
  );
}

async function arrastrar(page: Page, boton: 'left' | 'right', x: number, y: number) {
  await page.mouse.move(JUNTO_A_KIRO.x, JUNTO_A_KIRO.y);
  await page.mouse.down({ button: boton });
  for (const avance of [0.25, 0.5, 0.75, 1]) {
    await page.mouse.move(JUNTO_A_KIRO.x + x * avance, JUNTO_A_KIRO.y + y * avance);
    await esperarUnFotograma(page);
  }
  await page.mouse.up({ button: boton });
  await esperarQuieta(page);
}

prueba.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(buscarRotulo(page, 'Kiro')).toBeVisible();
  await esperarQuieta(page);
});

prueba('acercar, desplazar, girar y volver a la vista completa', async ({ page }) => {
  const alAbrir = await medir(page, 'Kiro');
  await page.mouse.move(JUNTO_A_KIRO.x, JUNTO_A_KIRO.y);
  await page.mouse.wheel(0, -1000);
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
  await page.mouse.wheel(0, -200);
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
