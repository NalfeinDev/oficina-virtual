import { expect, type Page } from '@playwright/test';

import { pruebaConSesion as prueba } from './apoyo/prueba.js';
import { buscarRotulo, esperarQuieta, medir } from './apoyo/rotulos.js';

const LADO_DEL_MAPA_DE_SOMBRAS = 2048;
const CENTRO = { x: 800, y: 480 };

interface Trabajo {
  renderizados: number;
  sombras: number;
}

declare global {
  interface Window {
    trabajo: Trabajo;
  }
}

function contarTrabajo(ladoDelMapa: number) {
  const trabajo = { renderizados: 0, sombras: 0 };
  const herramientasDeReact = {
    supportsFiber: true,
    renderers: new Map(),
    inject: () => 1,
    checkDCE: () => {},
    onCommitFiberRoot: () => (trabajo.renderizados += 1),
    onCommitFiberUnmount: () => {},
    onPostCommitFiberRoot: () => {},
  };
  Object.assign(window, { trabajo, __REACT_DEVTOOLS_GLOBAL_HOOK__: herramientasDeReact });

  const prototipo = WebGL2RenderingContext.prototype;
  // oxlint-disable-next-line typescript/unbound-method -- el Proxy la llama con su contexto
  prototipo.viewport = new Proxy(prototipo.viewport, {
    apply(original, contexto, medidas: [number, number, number, number]) {
      if (medidas[2] === ladoDelMapa && medidas[3] === ladoDelMapa) trabajo.sombras += 1;
      return Reflect.apply(original, contexto, medidas);
    },
  });
}

const leerTrabajo = (page: Page) => page.evaluate(() => ({ ...window.trabajo }));

async function arrastrar(page: Page, button: 'left' | 'right') {
  await page.mouse.move(CENTRO.x, CENTRO.y);
  await page.mouse.down({ button });
  await page.mouse.move(CENTRO.x + 150, CENTRO.y + 60, { steps: 10 });
  await page.mouse.up({ button });
}

const MOVIMIENTOS: Record<string, (page: Page) => Promise<void>> = {
  rueda: async (page) => {
    for (let i = 0; i < 4; i++) await page.mouse.wheel(0, -120);
  },
  arrastre: (page) => arrastrar(page, 'left'),
  giro: (page) => arrastrar(page, 'right'),
  teclado: async (page) => {
    await page.getByRole('application').focus();
    await page.keyboard.press('ArrowRight', { delay: 200 });
  },
};

prueba('mover la cámara no renderiza React ni recalcula las sombras', async ({ page }) => {
  await page.addInitScript(contarTrabajo, LADO_DEL_MAPA_DE_SOMBRAS);
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');
  await expect(buscarRotulo(page, 'Kiro')).toBeVisible();
  await page.mouse.move(CENTRO.x, CENTRO.y);
  await page.waitForResponse(/PaginaDelMes-.*\.js$/);
  await page.waitForLoadState('networkidle');
  await esperarQuieta(page);
  const alAbrir = await leerTrabajo(page);
  expect(alAbrir.renderizados).toBeGreaterThan(0);
  expect(alAbrir.sombras).toBeGreaterThan(0);

  for (const [nombre, mover] of Object.entries(MOVIMIENTOS)) {
    const antes = await medir(page, 'Kiro');
    await mover(page);
    await esperarQuieta(page);

    expect(await medir(page, 'Kiro'), nombre).not.toEqual(antes);
    expect(await leerTrabajo(page), nombre).toEqual(alAbrir);
  }
});

prueba('viajar a un departamento no recalcula las sombras', async ({ page }) => {
  await page.addInitScript(contarTrabajo, LADO_DEL_MAPA_DE_SOMBRAS);
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');
  await expect(buscarRotulo(page, 'Kiro')).toBeVisible();
  await esperarQuieta(page);
  const { sombras } = await leerTrabajo(page);
  expect(sombras).toBeGreaterThan(0);

  await page.getByRole('link', { name: 'Coordinación de mi vida' }).click();
  await expect(buscarRotulo(page, 'Vera')).toBeHidden();
  await esperarQuieta(page);

  expect((await leerTrabajo(page)).sombras).toBe(sombras);
});
