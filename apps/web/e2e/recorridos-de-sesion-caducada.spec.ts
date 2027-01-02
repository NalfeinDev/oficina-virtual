import { expect, type Page } from '@playwright/test';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import {
  caducarLasSesiones,
  cerrarLasSesiones,
  seHaCerradoLaSesion,
  volverALaPestana,
} from './apoyo/caducidad.js';
import { calcularCodigoSiguiente } from './apoyo/codigos.js';
import { crearCuenta, prepararCookieDeSesion } from './apoyo/cuenta.js';
import { CONTRASENA, CORREO } from './apoyo/datos-inventados.js';
import { olvidarIntentos } from './apoyo/intentos.js';
import { prueba } from './apoyo/prueba.js';
import { comprobarQueCabe } from './apoyo/tamanos.js';

const NUEVA = 'siete barcos de papel';

const tarjeta = (page: Page) => page.getByRole('dialog', { name: /hay que volver a entrar/ });
const campoNuevo = (page: Page) => page.locator('[autocomplete=new-password]');
const pulsar = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).click();

async function revisar(page: Page) {
  await comprobarQueCabe(page);
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
}

async function escribirContrasena(page: Page) {
  await tarjeta(page).getByLabel('Contraseña', { exact: true }).fill(CONTRASENA);
  await pulsar(page, 'Entrar');
}

async function entrarDeNuevo(page: Page) {
  await page.getByLabel('Correo').fill(CORREO);
  await page.getByLabel('Contraseña', { exact: true }).fill(CONTRASENA);
  await pulsar(page, 'Entrar');
  await page.getByLabel('Código de 6 cifras').fill(calcularCodigoSiguiente(secreto));
}

async function leerLoAccesible(page: Page): Promise<string[]> {
  const navegador = await page.context().newCDPSession(page);
  const { nodes } = await navegador.send('Accessibility.getFullAXTree');
  return nodes.filter(({ ignored }) => !ignored).map(({ name }) => String(name?.value));
}

let secreto: string;

prueba.beforeEach(async ({ page }) => {
  await olvidarIntentos();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const cuenta = await crearCuenta();
  ({ secreto } = cuenta);
  await page.context().addCookies([prepararCookieDeSesion(cuenta)]);
});

prueba('caduca al guardar: entra encima y lo escrito se guarda', async ({ page }) => {
  await page.goto('/configuracion');
  await page.getByRole('button', { name: /^Contraseña/ }).click();
  await campoNuevo(page).fill(NUEVA);
  await caducarLasSesiones();
  await pulsar(page, 'Cambiar la contraseña');

  await expect(tarjeta(page).getByLabel('Contraseña', { exact: true })).toBeFocused();
  await expect(tarjeta(page).getByLabel('Correo')).toHaveValue(CORREO);
  await expect(campoNuevo(page)).toHaveValue(NUEVA);
  await revisar(page);
  await escribirContrasena(page);
  await expect(tarjeta(page).getByLabel('Código de 6 cifras')).toBeFocused();
  await revisar(page);
  await tarjeta(page).getByLabel('Código de 6 cifras').fill(calcularCodigoSiguiente(secreto));

  await expect(page.getByText(/^Contraseña cambiada/)).toBeFocused();
  await expect(tarjeta(page)).toBeHidden();
});

prueba(
  'lo de detrás no se puede usar con el teclado ni leer, y el panel sigue abierto',
  async ({ page, browserName }) => {
    await page.goto('/gastos');
    const panel = page.locator('[data-slot=sheet-content]');
    await expect(panel).toBeVisible();
    await caducarLasSesiones();
    await volverALaPestana(page);
    await expect(tarjeta(page)).toBeVisible();

    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await expect(tarjeta(page)).toBeVisible();
    for (let i = 0; i < 12; i += 1) {
      await page.keyboard.press('Tab');
      const estaDetras = await page.evaluate(
        () =>
          document.activeElement !== document.body &&
          !document.activeElement?.closest('dialog[open]'),
      );
      expect(estaDetras).toBe(false);
    }
    if (browserName === 'chromium') {
      const loQueLee = await leerLoAccesible(page);
      expect(loQueLee).toContain('No soy yo');
      expect(loQueLee).not.toContain('Cerrar el panel');
      expect(loQueLee).not.toContain('Gastos y ahorro');
    }
    const loQueSeVe = await page.evaluate(
      () => document.elementFromPoint(5, 5)?.closest('dialog') !== null,
    );
    expect(loQueSeVe).toBe(true);

    await escribirContrasena(page);
    await page.getByLabel(/No pedirme el código aquí/).check();
    await tarjeta(page).getByLabel('Código de 6 cifras').fill(calcularCodigoSiguiente(secreto));
    await expect(tarjeta(page)).toBeHidden();
    await expect(panel).toBeVisible();
    await expect(page).toHaveURL('/gastos');

    await caducarLasSesiones();
    await volverALaPestana(page);
    await escribirContrasena(page);
    await expect(tarjeta(page)).toBeHidden();
    await expect(panel).toBeVisible();
  },
);

prueba('con dos pestañas: se abren juntas y se cierran juntas', async ({ page, context }) => {
  const otra = await context.newPage();
  await page.goto('/configuracion');
  await otra.goto('/configuracion/contrasena');
  await campoNuevo(otra).fill(NUEVA);
  await caducarLasSesiones();
  await volverALaPestana(page);
  await volverALaPestana(otra);
  await expect(tarjeta(page)).toBeVisible();
  await expect(tarjeta(otra)).toBeVisible();

  await escribirContrasena(page);
  await tarjeta(page).getByLabel('Código de 6 cifras').fill(calcularCodigoSiguiente(secreto));
  await expect(tarjeta(page)).toBeHidden();
  await expect(tarjeta(otra)).toBeHidden();
  await expect(campoNuevo(otra)).toHaveValue(NUEVA);

  await pulsar(page, 'Cerrar sesión');
  await expect(page).toHaveURL('/entrar');
  await expect(otra).toHaveURL('/entrar');
});

prueba('«No soy yo» avisa, va a la entrada y volver atrás no enseña nada', async ({ page }) => {
  await page.goto('/');
  await page.goto('/configuracion');
  await expect(page.getByRole('list', { name: 'Desde dónde has entrado' })).toBeVisible();
  await caducarLasSesiones();
  await volverALaPestana(page);
  await pulsar(page, 'No soy yo');
  await revisar(page);
  await pulsar(page, 'Salir y entrar con otra cuenta');

  await expect(page).toHaveURL('/entrar');
  await expect(page.getByLabel('Correo')).toHaveValue('');
  await page.goBack();
  await expect(page).toHaveURL('/entrar');
});

prueba('abrir la web ya caducada lleva a entrar y recuerda adónde iba', async ({ page }) => {
  await caducarLasSesiones();
  await page.goto('/gastos');

  await expect(page).toHaveURL('/entrar?volver=%2Fgastos');
  await expect(page.getByLabel('Correo')).toHaveValue('');
  await expect(tarjeta(page)).toBeHidden();
});

prueba(
  'cerrada desde otro dispositivo: lo explica y vuelve a la página a la que iba',
  async ({ page }) => {
    await cerrarLasSesiones();
    await page.goto('/configuracion/codigos');

    await expect(page).toHaveURL('/sesion-caducada?volver=%2Fconfiguracion%2Fcodigos');
    await expect(seHaCerradoLaSesion(page)).toBeVisible();
    await expect(page.getByLabel('Correo')).toHaveValue('');
    await revisar(page);
    await entrarDeNuevo(page);

    await expect(page).toHaveURL('/configuracion/codigos');
    await expect(page.getByRole('heading', { name: 'Crea códigos nuevos' })).toBeVisible();
  },
);

prueba(
  'cerrada con una página abierta: cualquier petición lleva ahí, y nunca fuera',
  async ({ page }) => {
    await page.goto('/configuracion');
    const accesos = page.getByRole('list', { name: 'Desde dónde has entrado' });
    await expect(accesos).toBeVisible();
    await cerrarLasSesiones();
    await accesos.getByRole('link').first().click();

    await expect(seHaCerradoLaSesion(page)).toBeVisible();
    await expect(accesos).toBeHidden();
    await page.goto('/sesion-caducada?volver=//ejemplo.test');
    await entrarDeNuevo(page);

    await expect(page).toHaveURL('/');
  },
);

prueba('ya cerrada, «Cerrar sesión» lleva a la entrada, también al reabrir', async ({ page }) => {
  await page.goto('/configuracion');
  const cerrar = page.getByRole('button', { name: 'Cerrar sesión', exact: true });
  await expect(cerrar).toBeVisible();
  await cerrarLasSesiones();
  await cerrar.click();

  await expect(page).toHaveURL('/entrar');
  await page.goto('/');
  await expect(page).toHaveURL(/^[^?]+\/entrar/);
  await expect(seHaCerradoLaSesion(page)).toBeHidden();
});
