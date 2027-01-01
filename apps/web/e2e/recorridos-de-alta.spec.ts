import { expect, type Page } from '@playwright/test';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { calcularCodigo, calcularCodigoSiguiente } from './apoyo/codigos.js';
import { crearCuenta } from './apoyo/cuenta.js';
import { CONTRASENA, CORREO } from './apoyo/datos-inventados.js';
import { pedirEnlaceDeAlta } from './apoyo/enlace-de-alta.js';
import { leerLaClave, pasarAEscribirElCodigo } from './apoyo/primer-codigo.js';
import { prueba } from './apoyo/prueba.js';
import { comprobarQueCabe } from './apoyo/tamanos.js';

async function elegirContrasena(page: Page) {
  await page.getByLabel('Contraseña', { exact: true }).fill(CONTRASENA);
  await page.getByRole('button', { name: 'Seguir' }).click();
}

async function revisarPantalla(page: Page, titulo: string | RegExp) {
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(titulo);
  await comprobarQueCabe(page);
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
}

prueba('del comando de alta a la oficina, recargando a medias', async ({ page, isMobile }) => {
  const enlace = await pedirEnlaceDeAlta();
  const secreto = new URL(enlace).hash.slice(1);
  const direcciones: string[] = [];
  page.on('request', (peticion) => direcciones.push(peticion.url()));
  await page.goto(enlace);

  await revisarPantalla(page, 'Elige tu contraseña');
  await expect(page).toHaveURL('/alta');
  await expect(page.getByText('Tu cuenta:')).toContainText(CORREO);
  await elegirContrasena(page);
  await revisarPantalla(page, /^Añade (el código a )?tu móvil$/);

  await pasarAEscribirElCodigo(page, isMobile);
  await page.reload();
  await expect(page.getByRole('alert')).toContainText('La página se ha recargado');
  await elegirContrasena(page);
  const clave = await leerLaClave(page, isMobile);
  await pasarAEscribirElCodigo(page, isMobile);
  await page.getByLabel('Código de 6 cifras').fill(calcularCodigo(clave));

  await revisarPantalla(page, /^Guarda tus códigos/);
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
  await expect(page).toHaveURL('/');
});

prueba('en el móvil, volver a la clave conserva las cifras', async ({ page, isMobile }) => {
  prueba.skip(!isMobile, 'en el ordenador, la clave y el código van en la misma pantalla');
  await page.goto(await pedirEnlaceDeAlta());
  await elegirContrasena(page);
  const clave = await leerLaClave(page, isMobile);
  await pasarAEscribirElCodigo(page, isMobile);
  await revisarPantalla(page, 'Escribe el código');
  await page.getByLabel('Código de 6 cifras').fill('123');

  await page.goBack();
  await revisarPantalla(page, /^Añade (el código a )?tu móvil$/);
  expect(await leerLaClave(page, isMobile)).toBe(clave);
  await pasarAEscribirElCodigo(page, isMobile);
  await expect(page.getByLabel('Código de 6 cifras')).toHaveValue('123');
  await page.getByRole('button', { name: 'Volver a la clave' }).click();
  await revisarPantalla(page, /^Añade (el código a )?tu móvil$/);
});

prueba('un enlace anterior ya no vale, y se explica', async ({ page }) => {
  const anterior = await pedirEnlaceDeAlta();
  await crearCuenta();
  await page.goto(anterior);

  await expect(page.getByRole('heading', { level: 1 })).toContainText('Pídele otra a Ignacio');
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
  await page.getByRole('button', { name: 'Ir a entrar' }).click();
  await expect(page).toHaveURL('/entrar');
});
