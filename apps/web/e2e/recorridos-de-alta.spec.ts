import { expect, type Page } from '@playwright/test';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { calcularCodigo, calcularCodigoSiguiente } from './apoyo/codigos.js';
import { crearCuenta } from './apoyo/cuenta.js';
import { CONTRASENA, CORREO } from './apoyo/datos-inventados.js';
import { pedirEnlaceDeAlta } from './apoyo/enlace-de-alta.js';
import { prueba } from './apoyo/prueba.js';
import { comprobarQueCabe } from './apoyo/tamanos.js';

const CLAVE_CON_ESPACIOS = /^[A-Z2-7]{4}( [A-Z2-7]{4}){7}$/;

async function elegirContrasena(page: Page) {
  await page.getByLabel('Contraseña nueva').fill(CONTRASENA);
  await page.getByRole('button', { name: 'Seguir' }).click();
}

async function leerClave(page: Page): Promise<string> {
  return (await page.getByText(CLAVE_CON_ESPACIOS).innerText()).replaceAll(' ', '');
}

async function revisarPantalla(page: Page, titulo: string) {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(titulo);
  await comprobarQueCabe(page);
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
}

prueba('del comando de alta a la oficina, recargando a medias', async ({ page }) => {
  const enlace = await pedirEnlaceDeAlta();
  const secreto = new URL(enlace).hash.slice(1);
  const direcciones: string[] = [];
  page.on('request', (peticion) => direcciones.push(peticion.url()));
  await page.goto(enlace);

  await revisarPantalla(page, 'Elige tu contraseña');
  await expect(page).toHaveURL('/alta');
  await expect(page.getByLabel('Tu correo')).toHaveValue(CORREO);
  await elegirContrasena(page);
  await revisarPantalla(page, 'Añade el código a tu móvil');

  await page.reload();
  await expect(page.getByRole('alert')).toContainText('La página se ha recargado');
  await elegirContrasena(page);
  const clave = await leerClave(page);
  await page.getByLabel('Escribe el código que te sale').fill(calcularCodigo(clave));
  await page.getByRole('button', { name: 'Comprobar el código' }).click();

  await revisarPantalla(page, 'Guarda tus códigos de recuperación');
  await expect(page.getByRole('listitem')).toHaveCount(10);
  const descarga = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar' }).click();
  expect((await descarga).suggestedFilename()).toBe('codigos-de-recuperacion.txt');
  await page.getByLabel('Los he guardado en un sitio seguro').check();
  await page.getByRole('button', { name: 'Ir a la oficina' }).click();

  await expect(page).toHaveURL('/');
  await expect(page.getByRole('figure', { name: /nueve zonas/ })).toBeVisible();
  expect(direcciones.filter((direccion) => direccion.includes(secreto))).toEqual([]);

  await page.context().clearCookies();
  await page.goto('/entrar');
  await page.getByLabel('Correo').fill(CORREO);
  await page.getByLabel('Contraseña', { exact: true }).fill(CONTRASENA);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByLabel('Código de 6 cifras').fill(calcularCodigoSiguiente(clave));
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL('/');
});

prueba('un enlace anterior ya no vale, y se explica', async ({ page }) => {
  const anterior = await pedirEnlaceDeAlta();
  await crearCuenta();
  await page.goto(anterior);

  await expect(page.getByRole('heading', { level: 1 })).toContainText('pide otro');
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
  await page.getByRole('button', { name: 'Ir a entrar' }).click();
  await expect(page).toHaveURL('/entrar');
});
