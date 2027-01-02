import { expect, type Page } from '@playwright/test';

import { caducarLasSesiones, volverALaPestana } from './apoyo/caducidad.js';
import { PIXELES_QUE_PUEDEN_BAILAR, prepararParaLaFoto } from './apoyo/capturas.js';
import { calcularCodigo } from './apoyo/codigos.js';
import { crearCuenta, prepararCookieDeSesion, reutilizarOCrearCuenta } from './apoyo/cuenta.js';
import { CONTRASENA, CORREO } from './apoyo/datos-inventados.js';
import { pedirEnlaceDeAlta } from './apoyo/enlace-de-alta.js';
import { dejarDeEstarIdentificada } from './apoyo/identificacion.js';
import { olvidarIntentos } from './apoyo/intentos.js';
import { leerLaClave } from './apoyo/primer-codigo.js';
import { prueba } from './apoyo/prueba.js';
import { buscarRotulo, esperarQuieta } from './apoyo/rotulos.js';
import {
  guardarUnDiaCualquiera,
  MEDIODIA,
  TAREA_DE_LA_FICHA,
  vaciarLasTareas,
} from './apoyo/tareas.js';

const TAMANIOS = [
  { width: 1440, height: 900 },
  { width: 1366, height: 768 },
] as const;
const CARPETA = 'capturas-de-ordenador';

const pulsar = (page: Page, name: string) => page.getByRole('button', { name }).click();
const casillas = (page: Page) => page.getByLabel('Código de 6 cifras');
const contrasena = (page: Page) => page.locator('[autocomplete$=password]:visible').last();
const verElTitulo = (page: Page, name: string | RegExp) =>
  expect(page.getByRole('heading', { name })).toBeVisible();

async function comparar(page: Page, nombre: string) {
  for (const tamanio of TAMANIOS) {
    await page.setViewportSize(tamanio);
    if (await page.locator('canvas').count()) await esperarQuieta(page);
    await prepararParaLaFoto(page);
    await expect.soft(page).toHaveScreenshot([CARPETA, `${nombre}-${tamanio.width}.png`], {
      maxDiffPixels: PIXELES_QUE_PUEDEN_BAILAR,
      mask: [page.getByRole('img', { name: /Código QR/ })],
    });
  }
}

async function compararLaVentana(page: Page, nombre: string) {
  const ventana = page.getByRole('alertdialog');
  await expect(ventana).toBeVisible();
  await prepararParaLaFoto(page);
  await expect
    .soft(ventana)
    .toHaveScreenshot([CARPETA, `${nombre}.png`], { maxDiffPixels: PIXELES_QUE_PUEDEN_BAILAR });
}

prueba.beforeEach(async ({ page }) => {
  await olvidarIntentos();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize(TAMANIOS[0]);
});

prueba('en ordenador, el alta sigue como se aprobó', async ({ page }) => {
  await page.goto(await pedirEnlaceDeAlta());
  await contrasena(page).focus();
  await comparar(page, 'alta-contrasena');
  await contrasena(page).fill(CONTRASENA);
  await pulsar(page, 'Seguir');
  await casillas(page).focus();
  await comparar(page, 'alta-movil');
  await casillas(page).fill(calcularCodigo(await leerLaClave(page, false)));
  await expect(page.getByRole('listitem')).toHaveCount(10);
  await comparar(page, 'alta-codigos');
});

prueba(
  'en ordenador, entrar y recuperar la contraseña siguen como se aprobaron',
  async ({ page, buzon }) => {
    await crearCuenta();
    await page.goto('/contrasena-olvidada');
    await page.getByLabel('Correo').focus();
    await comparar(page, 'olvidada');
    await page.getByLabel('Correo').fill(CORREO);
    await pulsar(page, 'Enviarme el enlace');
    await verElTitulo(page, /^Si ese correo/);
    await comparar(page, 'correo-enviado');
    await page.goto(await buzon.esperarEnlace());
    await contrasena(page).focus();
    await comparar(page, 'restablecer');

    await page.goto('/entrar');
    await pulsar(page, 'Entrar');
    await expect(page.getByLabel('Correo')).toBeFocused();
    await comparar(page, 'entrar-con-errores');
    await page.getByLabel('Correo').fill(CORREO);
    await contrasena(page).fill(CONTRASENA);
    await pulsar(page, 'Entrar');
    await casillas(page).focus();
    await comparar(page, 'entrar-codigo');
  },
);

prueba('en ordenador, las pantallas de cada cambio siguen como se aprobaron', async ({ page }) => {
  await page.context().addCookies([prepararCookieDeSesion(await crearCuenta())]);
  await page.goto('/configuracion/contrasena');
  await expect(contrasena(page)).toBeFocused();
  await comparar(page, 'cambiar-contrasena');
  await page.goto('/configuracion/movil');
  await verElTitulo(page, 'Cambia de móvil');
  await comparar(page, 'cambiar-de-movil');
  await pulsar(page, 'Empezar');
  await casillas(page).focus();
  await comparar(page, 'cambiar-de-movil-codigo');
  await page.goto('/configuracion/codigos');
  await verElTitulo(page, 'Crea códigos nuevos');
  await comparar(page, 'crear-codigos');
  await dejarDeEstarIdentificada();
  await pulsar(page, 'Crear los códigos');
  await compararLaVentana(page, 'confirma-que-eres-tu');
});

prueba('en ordenador, la oficina y sus avisos siguen como se aprobaron', async ({ page }) => {
  await page.clock.setFixedTime(MEDIODIA);
  await vaciarLasTareas();
  await page.context().addCookies([prepararCookieDeSesion(await reutilizarOCrearCuenta())]);
  await page.goto('/');
  await expect(buscarRotulo(page, 'Kiro')).toBeVisible();
  await comparar(page, 'oficina');
  await page.goto('/gastos');
  await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1');
  await comparar(page, 'oficina-con-panel');
  await page.goto('/no-existe');
  await verElTitulo(page, /no existe/);
  await comparar(page, 'no-existe');
  await page.goto('/configuracion/contrasena');
  await expect(contrasena(page)).toBeFocused();
  await caducarLasSesiones();
  await volverALaPestana(page);
  await expect(page.getByRole('dialog')).toBeVisible();
  await comparar(page, 'sesion-caducada');
});

prueba('en ordenador, las tareas, su ficha y el mes siguen como se aprobaron', async ({ page }) => {
  await page.clock.setFixedTime(MEDIODIA);
  const cuenta = await crearCuenta();
  await vaciarLasTareas();
  await guardarUnDiaCualquiera(cuenta);
  await page.context().addCookies([prepararCookieDeSesion(cuenta)]);
  await page.goto('/coordinacion');
  await expect(page.getByRole('button', { name: /^Hecha: Regar/ }).first()).toBeVisible();
  await comparar(page, 'tareas');
  await page.goto(`/coordinacion?tarea=${TAREA_DE_LA_FICHA}`);
  await expect(page.getByRole('region', { name: 'La tarea' })).toBeVisible();
  await comparar(page, 'tarea-ficha');
  await page.goto('/calendario');
  await expect(page.getByRole('gridcell', { name: /Regar/ }).first()).toBeVisible();
  await comparar(page, 'calendario');
});
