import { expect, type Page } from '@playwright/test';
import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { calcularCodigoSiguiente } from './apoyo/codigos.js';
import { crearCuenta } from './apoyo/cuenta.js';
import { CONTRASENA, CORREO } from './apoyo/datos-inventados.js';
import { olvidarIntentos } from './apoyo/intentos.js';
import { prueba } from './apoyo/prueba.js';
import { comprobarQueCabe } from './apoyo/tamanos.js';

const INTENTOS_PERMITIDOS = 5;
const LA_OFICINA = /PaginaOficina.*\.js/;
const botonEntrar = (page: Page) => page.getByRole('button', { name: 'Entrar' });

async function escribirContrasena(page: Page, contrasena = CONTRASENA) {
  await page.getByLabel('Correo').fill(CORREO);
  await page.getByLabel('Contraseña', { exact: true }).fill(contrasena);
  await botonEntrar(page).click();
}

prueba('sin sesión solo se descarga la pantalla de entrar', async ({ page }) => {
  const descargas: string[] = [];
  page.on('request', (peticion) => descargas.push(peticion.url()));
  await page.goto('/gastos');

  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
  await expect(page).toHaveURL('/entrar?volver=%2Fgastos');
  await expect(page).toHaveTitle(NOMBRE_APLICACION);
  await expect(botonEntrar(page)).toBeInViewport();
  await comprobarQueCabe(page);
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
  expect(descargas.filter((url) => LA_OFICINA.test(url))).toEqual([]);
});

prueba('entrar con código, y volver a entrar sin él en este dispositivo', async ({ page }) => {
  const { secreto } = await crearCuenta();
  await page.goto('/gastos');
  await escribirContrasena(page);

  await expect(page.getByLabel('Código de 6 cifras')).toBeFocused();
  await expect(botonEntrar(page)).toBeInViewport();
  await comprobarQueCabe(page);
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
  await page.reload();
  await page.getByLabel(/No pedirme el código aquí/).check();
  await page.getByLabel('Código de 6 cifras').fill(calcularCodigoSiguiente(secreto));

  await expect(page).toHaveURL('/gastos');
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Gastos y ahorro');
  await page.reload();
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Gastos y ahorro');

  await page.context().clearCookies({ name: '__Host-sesion' });
  await page.goto('/');
  await escribirContrasena(page);
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(NOMBRE_APLICACION);
});

prueba('las cookies del acceso van protegidas', async ({ page }) => {
  const { secreto } = await crearCuenta();
  await page.goto('/entrar');
  await escribirContrasena(page);
  await page.getByLabel('Código de 6 cifras').fill(calcularCodigoSiguiente(secreto));
  await expect(page).toHaveURL('/');

  const cookies = await page.context().cookies();
  expect(cookies.map(({ name }) => name).toSorted()).toEqual(['__Host-conocido', '__Host-sesion']);
  for (const cookie of cookies) {
    expect(cookie).toMatchObject({ httpOnly: true, secure: true, sameSite: 'Lax', path: '/' });
  }
});

prueba('sin el móvil, con un código de recuperación y solo con el teclado', async ({ page }) => {
  const { codigos } = await crearCuenta();
  await page.goto('/entrar');
  await page.getByLabel('Correo').focus();
  await page.keyboard.type(CORREO);
  await page.keyboard.press('Tab');
  await page.keyboard.type(CONTRASENA);
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Código de 6 cifras')).toBeFocused();

  await page.getByRole('button', { name: 'No tengo el móvil' }).press('Enter');
  await expect(page.getByLabel('Código de recuperación')).toBeFocused();
  await page.keyboard.type(codigos[0]?.toLowerCase() ?? '');
  await page.keyboard.press('Enter');

  await expect(page.getByRole('heading', { name: 'Ya estás dentro' })).toBeFocused();
  await page.getByRole('button', { name: 'Seguir a la oficina' }).press('Enter');

  await expect(page).toHaveURL('/');
});

prueba('una contraseña que no es: lo explica y conserva el correo', async ({ page }) => {
  await page.goto('/entrar');
  await escribirContrasena(page, 'esta no es la contraseña');

  await expect(page.getByRole('alert')).toContainText('El correo o la contraseña no coinciden');
  await expect(page.getByLabel('Correo')).toHaveValue(CORREO);
  await expect(page.getByLabel('Contraseña', { exact: true })).toBeFocused();
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
});

prueba(
  'tras varios fallos dice cuánto falta y ofrece recuperar la contraseña',
  async ({ page }) => {
    await olvidarIntentos();
    await crearCuenta();
    await page.goto('/entrar');
    for (let intento = 1; intento <= INTENTOS_PERMITIDOS; intento += 1) {
      const respuesta = page.waitForResponse('**/api/acceso/entrar');
      await escribirContrasena(page, `esta no es la contraseña ${intento}`);
      await respuesta;
      await expect(botonEntrar(page)).toBeEnabled();
    }
    await escribirContrasena(page);

    await expect(page.getByText('Han sido varios intentos seguidos.')).toBeVisible();
    await expect(page.getByRole('timer')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Volver a probar' })).toBeDisabled();
    await comprobarQueCabe(page);
    expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
    await page.getByRole('link', { name: 'He olvidado la contraseña' }).click();
    await expect(page).toHaveURL('/contrasena-olvidada');
    await olvidarIntentos();
  },
);
