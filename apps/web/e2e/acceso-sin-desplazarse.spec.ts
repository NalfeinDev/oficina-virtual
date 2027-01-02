import { expect, type Page } from '@playwright/test';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { calcularCodigo } from './apoyo/codigos.js';
import { crearCuenta } from './apoyo/cuenta.js';
import { CONTRASENA, CORREO } from './apoyo/datos-inventados.js';
import { pedirEnlaceDeAlta } from './apoyo/enlace-de-alta.js';
import { olvidarIntentos } from './apoyo/intentos.js';
import { prueba } from './apoyo/prueba.js';

const PORTATIL = { width: 1366, height: 768 };
const CLAVE_CON_ESPACIOS = /^[A-Z2-7]{4}( [A-Z2-7]{4}){7}$/;
const casillas = (page: Page) => page.getByLabel('Código de 6 cifras');

async function comprobarQueNoSeDesplaza(page: Page, titulo: string) {
  await expect(page.getByRole('heading', { level: 1 })).toContainText(titulo);
  const loQueSobra = await page.evaluate(() =>
    Math.max(
      ...[
        document.documentElement,
        ...document.querySelectorAll('main, :has(> [data-tarjeta])'),
      ].map((elemento) => elemento.scrollHeight - elemento.clientHeight),
    ),
  );
  expect(loQueSobra, titulo).toBeLessThanOrEqual(0);
  for (const boton of await page.getByRole('button').all()) {
    await expect(boton).toBeInViewport({ ratio: 1 });
  }
}

prueba.beforeEach(async ({ page }) => {
  await olvidarIntentos();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize(PORTATIL);
});

prueba('en un portátil, el alta cabe entera en sus tres pasos', async ({ page }) => {
  await page.goto(await pedirEnlaceDeAlta());
  await comprobarQueNoSeDesplaza(page, 'Elige tu contraseña');
  await page.getByLabel('Contraseña', { exact: true }).fill(CONTRASENA);
  await page.getByRole('button', { name: 'Seguir' }).click();

  await comprobarQueNoSeDesplaza(page, 'Añade el código a tu móvil');
  const qr = await page.getByRole('img', { name: /Código QR/ }).boundingBox();
  const codigo = await casillas(page).boundingBox();
  if (!qr || !codigo) throw new Error('Falta el QR o el código');
  expect(qr.x + qr.width).toBeLessThan(codigo.x);
  await casillas(page).fill('000000');
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(casillas(page)).toHaveValue('');
  await comprobarQueNoSeDesplaza(page, 'Añade el código a tu móvil');
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

  await page.getByRole('button', { name: 'No puedo escanearlo' }).click();
  await comprobarQueNoSeDesplaza(page, 'Añade el código a tu móvil');
  const clave = await page.getByText(CLAVE_CON_ESPACIOS).innerText();
  await casillas(page).fill(calcularCodigo(clave.replaceAll(' ', '')));
  await comprobarQueNoSeDesplaza(page, 'Guarda tus códigos de recuperación');
});

prueba(
  'en un portátil, entrar y recuperar la contraseña caben enteras',
  async ({ page, buzon }) => {
    await crearCuenta();
    await page.goto('/entrar');
    await comprobarQueNoSeDesplaza(page, 'Tu oficina te espera');
    await page.getByLabel('Correo').fill(CORREO);
    await page.getByLabel('Contraseña', { exact: true }).fill(CONTRASENA);
    await page.getByRole('button', { name: 'Entrar' }).click();

    await comprobarQueNoSeDesplaza(page, 'Confirma que eres tú');
    await casillas(page).fill('000000');
    await expect(page.getByRole('alert')).toBeVisible();
    await comprobarQueNoSeDesplaza(page, 'Confirma que eres tú');
    expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

    await page.goto('/contrasena-olvidada');
    await comprobarQueNoSeDesplaza(page, '¿Has olvidado');
    await page.getByLabel('Correo').fill(CORREO);
    await page.getByRole('button', { name: 'Enviarme el enlace' }).click();
    await comprobarQueNoSeDesplaza(page, 'Si ese correo');
    await page.goto(await buzon.esperarEnlace());
    await comprobarQueNoSeDesplaza(page, 'Elige otra contraseña');
  },
);
