import { type Browser, expect, type Page } from '@playwright/test';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { volverALaPestana } from './apoyo/caducidad.js';
import { calcularCodigo, calcularCodigoSiguiente } from './apoyo/codigos.js';
import { crearCuenta, prepararCookieDeSesion } from './apoyo/cuenta.js';
import { CONTRASENA, CORREO } from './apoyo/datos-inventados.js';
import { dejarDeEstarIdentificada } from './apoyo/identificacion.js';
import { olvidarIntentos } from './apoyo/intentos.js';
import { leerLaClave, pasarAEscribirElCodigo } from './apoyo/primer-codigo.js';
import { prueba } from './apoyo/prueba.js';
import { URL_WEB } from './apoyo/puertos.js';
import { comprobarQueCabe } from './apoyo/tamanos.js';

const ANCHO_DE_ORDENADOR = 768;
const NUEVA = 'siete barcos de papel';
const OTRO_NAVEGADOR = 'Mozilla/5.0 (X11; Linux x86_64; rv:150.0) Gecko/20100101 Firefox/150.0';

const accesos = (page: Page) => page.getByRole('list', { name: 'Desde dónde has entrado' });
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

async function entrarDesdeOtro(browser: Browser, codigo: string): Promise<Page> {
  const contexto = await browser.newContext({
    baseURL: URL_WEB,
    ignoreHTTPSErrors: true,
    userAgent: OTRO_NAVEGADOR,
  });
  const otra = await contexto.newPage();
  await escribirContrasena(otra);
  await otra.getByLabel(/No pedirme el código aquí/).check();
  await otra.getByLabel('Código de 6 cifras').fill(codigo);
  await expect(otra).toHaveURL('/');
  return otra;
}

const esEstrecha = (page: Page) => (page.viewportSize()?.width ?? 0) < ANCHO_DE_ORDENADOR;

async function escribirQuienEs(page: Page) {
  const pantalla = page.getByRole(esEstrecha(page) ? 'dialog' : 'alertdialog', {
    name: 'Confirma que eres tú',
  });
  await expect(pantalla).toBeVisible();
  await revisar(page);
  await pantalla.getByLabel('Tu contraseña de ahora').fill(CONTRASENA);
  if (esEstrecha(page)) await pulsar(page, 'Seguir');
  return pantalla;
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
    const otra = await entrarDesdeOtro(browser, calcularCodigoSiguiente(cuenta.secreto));

    await page.goto('/');
    await page.getByRole('link', { name: 'Configuración' }).click();
    await expect(page).toHaveURL('/configuracion');
    await expect(accesos(page).getByRole('listitem')).toHaveCount(2);
    await revisar(page);
    await page.getByRole('link', { name: /^Firefox en Linux/ }).click();
    await expect(page.getByRole('heading', { name: 'Firefox en Linux' })).toBeFocused();
    await expect(page.getByText('No pide el código')).toBeVisible();
    await revisar(page);
    await page.getByRole('link', { name: 'Volver a Seguridad' }).click();

    await pulsar(page, 'Cerrar la sesión de Firefox en Linux');
    await expect(page.getByRole('alertdialog')).toContainText(
      'Para volver a entrar hará falta la contraseña y el código.',
    );
    await revisar(page);
    await pulsar(page, 'Cerrar la sesión');

    await expect(page.getByRole('alertdialog')).toBeHidden();
    await expect(accesos(page).getByRole('listitem')).toHaveCount(1);
    await volverALaPestana(otra);
    await expect(otra).toHaveURL('/entrar');
    await expect(otra.getByRole('alert')).toContainText('Esta sesión se ha cerrado desde otro');
    await escribirContrasena(otra);
    await expect(otra.getByLabel('Código de 6 cifras')).toBeVisible();
    await otra.context().close();
  },
);

prueba('cerrar todos los demás deja solo el actual', async ({ page, browser }) => {
  const cuenta = await crearCuenta();
  await page.context().addCookies([prepararCookieDeSesion(cuenta)]);
  const otra = await entrarDesdeOtro(browser, calcularCodigoSiguiente(cuenta.secreto));
  await page.goto('/configuracion');
  await expect(accesos(page).getByRole('listitem')).toHaveCount(2);

  await pulsar(page, 'Cerrar todos los demás');
  await pulsar(page, 'Cerrar todas las demás');

  await expect(accesos(page).getByRole('listitem')).toHaveCount(1);
  await expect(accesos(page)).toContainText('Este dispositivo');
  await expect(page.getByRole('button', { name: 'Cerrar todos los demás' })).toBeHidden();
  await otra.reload();
  await expect(otra).toHaveURL('/entrar');
  await expect(otra.getByRole('alert')).toContainText('Esta sesión se ha cerrado desde otro');
  await otra.context().close();
});

prueba(
  'si la cierran desde otro sitio, lo nota sola al volver a la pestaña',
  async ({ page, browser }) => {
    const cuenta = await crearCuenta();
    await page.context().addCookies([prepararCookieDeSesion(cuenta)]);
    const otra = await entrarDesdeOtro(browser, calcularCodigoSiguiente(cuenta.secreto));
    await otra.goto('/configuracion');
    await expect(accesos(otra)).toBeVisible();
    await page.goto('/configuracion');
    await pulsar(page, 'Cerrar todos los demás');
    await pulsar(page, 'Cerrar todas las demás');
    await expect(accesos(page).getByRole('listitem')).toHaveCount(1);

    await otra.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));

    await expect(otra.getByRole('alert')).toContainText('Esta sesión se ha cerrado desde otro');
    await expect(accesos(otra)).toBeHidden();
    await otra.context().close();
  },
);

prueba('al salir no queda nada, ni volviendo atrás', async ({ page }) => {
  await page.context().addCookies([prepararCookieDeSesion(await crearCuenta())]);
  await page.goto('/configuracion');
  await expect(accesos(page)).toBeVisible();

  await pulsar(page, 'Cerrar sesión');

  await expect(page).toHaveURL('/entrar');
  await page.goto('/configuracion');
  await expect(page).toHaveURL('/entrar?volver=%2Fconfiguracion');
  await page.goBack();
  await expect(page.getByLabel('Correo')).toBeVisible();
  await expect(accesos(page)).toBeHidden();
});

prueba(
  'cambiar la contraseña pide identificarse, sigue dentro y deja fuera a los demás',
  async ({ page, browser, buzon }) => {
    const cuenta = await crearCuenta();
    const codigo = calcularCodigoSiguiente(cuenta.secreto);
    const otra = await entrarDesdeOtro(browser, codigo);
    await dejarDeEstarIdentificada();
    await page.context().addCookies([prepararCookieDeSesion(cuenta)]);
    await page.goto('/configuracion');

    await page.getByRole('button', { name: /^Contraseña/ }).click();
    const sinMovil = esEstrecha(page)
      ? 'No tengo el móvil'
      : '¿Sin el móvil? Usa uno de recuperación';
    const dialogo = await escribirQuienEs(page);
    await dialogo.getByLabel('Código de 6 cifras').fill(codigo);
    await expect(dialogo.getByLabel('Código de 6 cifras')).toHaveAccessibleDescription(
      'Ese código ya se ha usado. Espera al siguiente, tarda menos de 30 segundos.',
    );
    await revisar(page);
    await pulsar(page, sinMovil);
    await dialogo.getByLabel('Código de recuperación').fill(cuenta.codigos[0] ?? '');
    await pulsar(page, 'Confirmar');

    await expect(page).toHaveURL('/configuracion/contrasena');
    await expect(dialogo).toBeHidden();
    const nueva = page.getByLabel(/^Contraseña/);
    await expect(nueva).toBeFocused();
    await expect(page.locator('img[src*="kiro-sinmirar"]')).toHaveCSS('opacity', '1');
    await nueva.fill(NUEVA);
    await revisar(page);
    await dejarDeEstarIdentificada();
    await pulsar(page, 'Cambiar la contraseña');
    await escribirQuienEs(page);
    await pulsar(page, sinMovil);
    await dialogo.getByLabel('Código de recuperación').fill(cuenta.codigos[1] ?? '');
    await pulsar(page, 'Confirmar');

    await expect(page).toHaveURL('/configuracion');
    await expect(page.getByText(/^Contraseña cambiada/)).toBeFocused();
    await expect(accesos(page).getByRole('listitem')).toHaveCount(1);
    await revisar(page);
    await buzon.esperarAsunto('La contraseña de tu oficina ha cambiado');
    await otra.reload();
    await expect(otra).toHaveURL('/entrar');
    await otra.context().close();
  },
);

prueba(
  'entra con uno de recuperación, cambia de móvil y el antiguo deja de valer',
  async ({ page, buzon, isMobile }) => {
    const { secreto, codigos } = await crearCuenta();
    await escribirContrasena(page);
    await pulsar(page, 'No tengo el móvil');
    await page.getByLabel('Código de recuperación').fill(codigos[0] ?? '');
    await pulsar(page, 'Entrar');
    await expect(page.getByText(/Te quedan 9 de 10/)).toBeVisible();
    await revisar(page);

    await pulsar(page, 'Cambiar de móvil');
    await expect(page.getByRole('heading', { name: 'Cambia de móvil' })).toBeFocused();
    await revisar(page);
    await pulsar(page, 'Empezar');
    await expect(
      page.getByRole('heading', { name: /^Añade el (código al )?móvil nuevo$/ }),
    ).toBeFocused();
    await revisar(page);
    const clave = await leerLaClave(page, isMobile);
    await pasarAEscribirElCodigo(page, isMobile);
    await page.getByLabel('Código de 6 cifras').fill(calcularCodigo(clave));

    await expect(page.getByRole('listitem')).toHaveCount(10);
    await revisar(page);
    const avisoAlRecargar = page.waitForEvent('dialog');
    const recarga = page.reload();
    const aviso = await avisoAlRecargar;
    expect(aviso.type()).toBe('beforeunload');
    await aviso.accept();
    await recarga;
    await expect(page.getByRole('alert')).toContainText('solo se enseñan una vez');
    await pulsar(page, 'Crear los códigos');
    const dialogo = await escribirQuienEs(page);
    await dialogo.getByLabel('Código de 6 cifras').fill(calcularCodigoSiguiente(clave));
    await expect(page.getByRole('listitem')).toHaveCount(10);
    const nuevo = await page.getByRole('listitem').first().innerText();
    await page.getByLabel('Los he guardado en un sitio seguro').check();
    await pulsar(page, 'Volver a Configuración');
    await expect(page.getByText(/^Ya tienes códigos nuevos/)).toBeFocused();
    await expect(page.getByRole('button', { name: /^Códigos de recuperación/ })).toContainText(
      '10 de 10',
    );
    await revisar(page);
    await buzon.esperarAsunto('Tienes códigos de recuperación nuevos');

    await pulsar(page, 'Cerrar sesión');
    await escribirContrasena(page);
    await page.getByLabel('Código de 6 cifras').fill(calcularCodigoSiguiente(secreto));
    await expect(page.getByRole('alert')).toContainText('no es correcto');
    await pulsar(page, 'No tengo el móvil');
    await page.getByLabel('Código de recuperación').fill(nuevo);
    await pulsar(page, 'Entrar');
    await pulsar(page, 'Seguir a la oficina');
    await expect(page).toHaveURL('/');
  },
);
