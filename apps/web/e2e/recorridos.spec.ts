import { expect, type Page } from '@playwright/test';
import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';

import { FICHAS_DE_DEPARTAMENTOS } from '../src/compartido/departamentos/departamentos.js';
import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { pruebaConSesion as prueba } from './apoyo/prueba.js';
import { buscarRotulo, esperarQuieta, medir } from './apoyo/rotulos.js';

const ALTO_HASTA_EL_CENTRO_DEL_ROTULO = 12;
const ALTURA_DONDE_BUSCAR_SUELO = 0.8;
const TIEMPO_PARA_LAS_NUEVE_ZONAS = 120_000;

const buscarPanel = (page: Page) => page.getByRole('dialog');

async function abrirLaOficina(page: Page) {
  await page.goto('/');
  await expect(buscarRotulo(page, 'Kiro')).toBeVisible();
  await esperarQuieta(page);
}

async function abrirLaLista(page: Page) {
  const boton = page.getByRole('button', { name: 'Departamentos' });
  if ((await boton.getAttribute('aria-expanded')) === 'false') await boton.press('Enter');
}

async function buscarSuelo(page: Page) {
  const lienzo = page.locator('canvas');
  const caja = await lienzo.boundingBox();
  if (!caja) throw new Error('La escena no está');
  for (let x = 0.3; x < 0.95; x += 0.02) {
    const punto = { x: caja.width * x, y: caja.height * ALTURA_DONDE_BUSCAR_SUELO };
    await page.mouse.move(punto.x, punto.y);
    const cursor = await lienzo.evaluate((elemento) => getComputedStyle(elemento).cursor);
    if (cursor === 'grab') return punto;
  }
  throw new Error('No se ha encontrado suelo libre');
}

prueba('visitar las nueve zonas tocándolas en la escena', async ({ page, hasTouch }) => {
  prueba.setTimeout(TIEMPO_PARA_LAS_NUEVE_ZONAS);
  await abrirLaOficina(page);

  for (const id of DEPARTAMENTOS) {
    const { nombre, avatar } = FICHAS_DE_DEPARTAMENTOS[id];
    const { x, y } = await medir(page, avatar);
    const centro = [x, y - ALTO_HASTA_EL_CENTRO_DEL_ROTULO] as const;
    await (hasTouch ? page.touchscreen.tap(...centro) : page.mouse.click(...centro));
    await expect(page).toHaveURL(`/${id}`);
    await expect(buscarPanel(page)).toHaveAccessibleName(nombre);

    await page.getByRole('button', { name: 'Cerrar el panel' }).click();
    await expect(page).toHaveURL('/');
    await expect(buscarPanel(page)).toHaveCount(0);
    await esperarQuieta(page);
  }
});

prueba('visitar las nueve zonas solo con el teclado', async ({ page }) => {
  prueba.setTimeout(TIEMPO_PARA_LAS_NUEVE_ZONAS);
  await abrirLaOficina(page);
  await abrirLaLista(page);

  for (const id of DEPARTAMENTOS) {
    const { nombre } = FICHAS_DE_DEPARTAMENTOS[id];
    await page.getByRole('link', { name: nombre }).press('Enter');
    await expect(buscarPanel(page)).toHaveAccessibleName(nombre);
    await expect(buscarPanel(page)).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(page).toHaveURL('/');
    await expect(buscarPanel(page)).toHaveCount(0);
  }
});

prueba('acercarse, desplazarse y volver a ver la oficina entera', async ({ page }) => {
  await abrirLaOficina(page);
  const alAbrir = await medir(page, 'Kiro');
  const escena = page.getByRole('application', { name: 'Cámara de la oficina' });

  await escena.press('+', { delay: 500 });
  await escena.press('ArrowRight', { delay: 200 });
  await esperarQuieta(page);
  expect(await medir(page, 'Kiro')).not.toEqual(alAbrir);

  await page.getByRole('button', { name: 'Ver toda la oficina' }).click();
  await esperarQuieta(page);
  const alVolver = await medir(page, 'Kiro');
  expect(alVolver.x).toBeCloseTo(alAbrir.x, 0);
  expect(alVolver.y).toBeCloseTo(alAbrir.y, 0);
});

prueba('doble clic en el suelo cierra el panel y vuelve', async ({ page, hasTouch }) => {
  prueba.skip(hasTouch, 'sin ratón se vuelve con el botón o cerrando el panel');
  await page.goto('/coordinacion');
  await expect(buscarPanel(page)).toBeVisible();
  await expect(buscarRotulo(page, 'Vera')).toBeHidden();
  await esperarQuieta(page);
  const suelo = await buscarSuelo(page);

  await page.mouse.dblclick(suelo.x, suelo.y);

  await expect(page).toHaveURL('/');
  await expect(buscarPanel(page)).toHaveCount(0);
  await expect(buscarRotulo(page, 'Vera')).toBeVisible();
});

prueba('un panel abierto por su dirección cabe y es accesible', async ({ page }) => {
  await page.goto('/salud');
  const panel = buscarPanel(page);
  await expect(panel).toHaveAccessibleName('Salud y bienestar');
  await expect(panel).toHaveCSS('opacity', '1');
  await expect(panel.getByRole('textbox', { name: 'Apunta algo para hoy' })).toBeInViewport();
  await expect(panel.getByRole('button', { name: 'Cerrar el panel' })).toBeInViewport();
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
  const seDesplaza = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(seDesplaza).toBe(false);
});

prueba('con la ayuda abierta, el primer Esc cierra solo la ayuda', async ({ page, hasTouch }) => {
  prueba.skip(hasTouch, 'En una pantalla táctil sin teclado no hay ayuda de teclas');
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

prueba('de una página que no existe se vuelve a la oficina', async ({ page }) => {
  await page.goto('/no-existe');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Volver a la oficina' })).toBeInViewport();
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

  await page.getByRole('button', { name: 'Volver a la oficina' }).click();
  await expect(page).toHaveURL('/');
  await expect(buscarRotulo(page, 'Kiro')).toBeVisible();
});
