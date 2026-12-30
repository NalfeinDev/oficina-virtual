import { expect, type Page } from '@playwright/test';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { prueba } from './apoyo/prueba.js';
import { buscarRotulo, esperarQuieta } from './apoyo/rotulos.js';

const buscarPanel = (page: Page) => page.getByRole('dialog');

async function abrirOficina(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.goto('/');
  await expect(buscarRotulo(page, 'Kiro')).toBeVisible();
}

prueba('se abre desde la lista con el teclado, y al cerrarlo el foco vuelve', async ({ page }) => {
  await abrirOficina(page, 1600, 900);
  const enlace = page.getByRole('link', { name: 'Gastos y ahorro' });
  await enlace.focus();
  await page.keyboard.press('Enter');
  await expect(buscarPanel(page)).toHaveAccessibleName('Gastos y ahorro');
  await expect(buscarPanel(page)).toBeFocused();
  await expect(buscarPanel(page)).toHaveCSS('opacity', '1');
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Cerrar el panel' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/');
  await expect(enlace).toBeFocused();
  await expect(buscarPanel(page)).toHaveCount(0);
});

prueba('con el panel abierto se elige otra zona en la escena sin cerrarlo', async ({ page }) => {
  await abrirOficina(page, 1600, 900);
  await page.getByRole('link', { name: 'Coordinación de mi vida' }).click();
  await expect(buscarRotulo(page, 'Vera')).toBeHidden();
  const panel = await buscarPanel(page).elementHandle();
  await expect(buscarPanel(page)).toHaveCSS('opacity', '1');
  await esperarQuieta(page);

  const rotulo = await buscarRotulo(page, 'Clara').boundingBox();
  if (!rotulo) throw new Error('El rótulo de Clara no está');
  await page.mouse.click(rotulo.x + rotulo.width / 2, rotulo.y + rotulo.height / 2);

  await expect(buscarPanel(page)).toHaveAccessibleName('Correo personal');
  expect(await panel?.evaluate((elemento) => elemento.isConnected)).toBe(true);
  await expect(page.getByRole('application')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(buscarPanel(page)).toHaveCount(0);
});

prueba('con la ayuda abierta, el primer Esc cierra solo la ayuda', async ({ page }) => {
  await page.goto('/salud');
  await expect(buscarPanel(page)).toBeVisible();
  await page.getByRole('button', { name: 'Teclas' }).click();
  await expect(page.getByText('Mayús + ← o →')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page.getByText('Mayús + ← o →')).toBeHidden();
  await expect(page).toHaveURL('/salud');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/');
});

for (const [width, height] of [
  [1600, 900],
  [1000, 700],
  [700, 900],
] as const) {
  prueba(`en ${width} × ${height} el panel no tapa la zona elegida`, async ({ page }) => {
    await abrirOficina(page, width, height);
    await page.goto('/salud');
    await expect(buscarRotulo(page, 'Vera')).toBeHidden();
    await expect(buscarPanel(page)).toHaveCSS('opacity', '1');
    await expect
      .poll(async () => {
        const panel = await buscarPanel(page).boundingBox();
        const rotulo = await buscarRotulo(page, 'Emma').boundingBox();
        if (!panel || !rotulo) return false;
        return rotulo.x + rotulo.width < panel.x || rotulo.y + rotulo.height < panel.y;
      })
      .toBe(true);
    await page.getByRole('button', { name: 'Ver toda la oficina' }).click();
    await expect(page).toHaveURL('/');
  });
}

prueba('la letra sale de la propia web', async ({ page }) => {
  const ajenas: string[] = [];
  const letras: string[] = [];
  page.on('request', (peticion) => {
    const url = new URL(peticion.url());
    if (url.origin !== new URL(page.url()).origin && url.protocol !== 'blob:')
      ajenas.push(url.href);
    if (peticion.resourceType() === 'font') letras.push(url.pathname);
  });
  await page.goto('/estado');
  await page.goto('/salud');
  await expect(buscarPanel(page)).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  expect(await page.evaluate(() => document.fonts.check('700 16px Nunito'))).toBe(true);
  expect(new Set(letras).size).toBe(2);
  expect(ajenas.filter((url) => !url.startsWith('data:') && !url.includes('/estado'))).toEqual([]);
});

prueba('si se pide menos movimiento, el panel aparece sin animación', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/salud');

  await expect(buscarPanel(page)).toHaveCSS('transition-property', 'none');
});
