import { type Browser, expect, type Page } from '@playwright/test';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { calcularCodigoSiguiente } from './apoyo/codigos.js';
import { crearCuenta, prepararCookieDeSesion } from './apoyo/cuenta.js';
import { CONTRASENA, CORREO } from './apoyo/datos-inventados.js';
import { olvidarIntentos } from './apoyo/intentos.js';
import { prueba } from './apoyo/prueba.js';
import { URL_WEB } from './apoyo/puertos.js';
import { comprobarQueCabe } from './apoyo/tamanos.js';

const OTRO_NAVEGADOR = 'Mozilla/5.0 (X11; Linux x86_64; rv:150.0) Gecko/20100101 Firefox/150.0';

const lista = (page: Page, name: string) => page.getByRole('list', { name });
const pulsar = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).click();

async function revisar(page: Page) {
  await comprobarQueCabe(page);
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
}

async function escribirContrasena(page: Page) {
  await page.goto('/entrar');
  await page.getByLabel('Correo').fill(CORREO);
  await page.getByLabel('Contraseña', { exact: true }).fill(CONTRASENA);
  await pulsar(page, 'Entrar');
}

async function entrarDesdeOtro(browser: Browser, secreto: string): Promise<Page> {
  const contexto = await browser.newContext({
    baseURL: URL_WEB,
    ignoreHTTPSErrors: true,
    userAgent: OTRO_NAVEGADOR,
  });
  const otra = await contexto.newPage();
  await escribirContrasena(otra);
  await otra.getByLabel('Código de 6 cifras').fill(calcularCodigoSiguiente(secreto));
  await otra.getByLabel(/Confiar en este dispositivo/).check();
  await pulsar(otra, 'Entrar');
  await expect(otra).toHaveURL('/');
  return otra;
}

prueba.beforeEach(async ({ page }) => {
  await olvidarIntentos();
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

prueba(
  'cerrar otra sesión la deja fuera, y allí vuelve a pedir el código',
  async ({ page, browser }) => {
    const cuenta = await crearCuenta();
    await page.context().addCookies([prepararCookieDeSesion(cuenta)]);
    const otra = await entrarDesdeOtro(browser, cuenta.secreto);

    await page.goto('/');
    await page.getByRole('link', { name: 'Configuración' }).click();
    await expect(page).toHaveURL('/configuracion');
    await expect(lista(page, 'Sesiones abiertas').getByRole('listitem')).toHaveCount(2);
    await expect(lista(page, 'Dispositivos de confianza')).toContainText('Firefox en Linux');
    await revisar(page);

    await pulsar(page, 'Cerrar la sesión de Firefox en Linux');
    await expect(page.getByRole('alertdialog')).toContainText(
      'Para volver a entrar hará falta la contraseña y el código.',
    );
    await revisar(page);
    await pulsar(page, 'Cerrar la sesión');

    await expect(page.getByRole('alertdialog')).toBeHidden();
    await expect(page.getByText('Solo está abierta esta.')).toBeVisible();
    await expect(page.getByText(/No hay ninguno/)).toBeVisible();
    await otra.reload();
    await expect(otra).toHaveURL('/entrar');
    await escribirContrasena(otra);
    await expect(otra.getByLabel('Código de 6 cifras')).toBeVisible();
    await otra.context().close();
  },
);

prueba('al salir no queda nada, ni volviendo atrás', async ({ page }) => {
  await page.context().addCookies([prepararCookieDeSesion(await crearCuenta())]);
  await page.goto('/configuracion');
  await expect(lista(page, 'Sesiones abiertas')).toBeVisible();

  await pulsar(page, 'Cerrar sesión');

  await expect(page).toHaveURL('/entrar');
  await page.goto('/configuracion');
  await expect(page).toHaveURL('/entrar?volver=%2Fconfiguracion');
  await page.goBack();
  await expect(page.getByLabel('Correo')).toBeVisible();
  await expect(lista(page, 'Sesiones abiertas')).toBeHidden();
});
