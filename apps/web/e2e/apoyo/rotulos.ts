import { expect, type Page } from '@playwright/test';

export function buscarRotulo(page: Page, avatar: string) {
  return page
    .locator('figure [aria-hidden] > div')
    .filter({ has: page.getByText(avatar, { exact: true }) });
}

export async function medir(page: Page, avatar: string) {
  const caja = await buscarRotulo(page, avatar).boundingBox();
  if (!caja) throw new Error(`El rótulo de ${avatar} no está`);
  return { x: caja.x + caja.width / 2, y: caja.y + caja.height };
}

export async function esperarQuieta(page: Page) {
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
