import { expect, type Page } from '@playwright/test';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import type { BuzonDeCorreo } from './apoyo/buzon.js';
import { calcularCodigoSiguiente } from './apoyo/codigos.js';
import { crearCuenta } from './apoyo/cuenta.js';
import { CONTRASENA, CORREO } from './apoyo/datos-inventados.js';
import { olvidarIntentos } from './apoyo/intentos.js';
import { prueba } from './apoyo/prueba.js';
import { comprobarQueCabe } from './apoyo/tamanos.js';

const NUEVA = 'siete barcos de papel';
const COOKIE_QUE_SOLO_EVITA_AVISOS = '__Host-conocido';

const pulsar = (page: Page, name: string) => page.getByRole('button', { name }).click();
const titulo = (page: Page) => page.getByRole('heading', { level: 1 });

async function revisarPantalla(page: Page, texto: string | RegExp) {
  await expect(page.getByRole('heading', { level: 1, name: texto })).toBeVisible();
  await comprobarQueCabe(page);
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);
}

async function pedirEnlace(page: Page, correo = CORREO) {
  await page.goto('/entrar');
  await page.getByRole('link', { name: 'He olvidado la contraseña' }).click();
  await revisarPantalla(page, /^(Contraseña olvidada|¿Has olvidado la contraseña\?)$/);
  await page.getByLabel('Correo').fill(correo);
  await pulsar(page, 'Enviarme el enlace');
  await revisarPantalla(page, 'Si ese correo es el de tu cuenta');
}

async function recibirEnlace(page: Page, buzon: BuzonDeCorreo): Promise<string> {
  await pedirEnlace(page);
  return buzon.esperarEnlace();
}

async function entrar(page: Page, contrasena: string) {
  await page.getByLabel('Correo').fill(CORREO);
  await page.getByLabel('Contraseña', { exact: true }).fill(contrasena);
  await pulsar(page, 'Entrar');
}

prueba.beforeEach(async ({ page }) => {
  await olvidarIntentos();
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

prueba(
  'del olvido a la oficina: correo, contraseña nueva y otro código',
  async ({ page, buzon }) => {
    const { secreto, codigos } = await crearCuenta();
    const enlace = await recibirEnlace(page, buzon);
    const secretoDelEnlace = new URL(enlace).hash.slice(1);
    const loQueViaja: string[] = [];
    page.on('request', (peticion) => {
      loQueViaja.push(peticion.url(), JSON.stringify(peticion.headers()));
    });
    await page.goto(enlace);

    await revisarPantalla(page, 'Elige otra contraseña');
    await expect(page).toHaveURL('/restablecer');
    await page.getByLabel(/^Contraseña/).fill(NUEVA);
    const codigo = calcularCodigoSiguiente(secreto);
    await page.getByLabel('Código de 6 cifras').fill(codigo);
    await pulsar(page, 'Cambiar la contraseña');

    await revisarPantalla(page, 'Se han cerrado todas las sesiones');
    await buzon.esperarAsunto('La contraseña de tu oficina ha cambiado');
    await page.reload();
    await expect(titulo(page)).toContainText('Se han cerrado todas las sesiones');
    expect(loQueViaja.filter((texto) => texto.includes(secretoDelEnlace))).toEqual([]);
    expect((await page.context().cookies()).map(({ name }) => name)).toEqual([
      COOKIE_QUE_SOLO_EVITA_AVISOS,
    ]);

    await pulsar(page, 'Ir a entrar');
    await entrar(page, CONTRASENA);
    await expect(page.getByRole('alert')).toContainText('no coinciden');
    await entrar(page, NUEVA);
    await page.getByLabel('Código de 6 cifras').fill(codigo);
    await expect(page.getByRole('alert')).toHaveText(
      'Ese código ya se ha usado. Espera al siguiente, tarda menos de 30 segundos.',
    );
    await comprobarQueCabe(page);
    await pulsar(page, 'No tengo el móvil');
    await page.getByLabel('Código de recuperación').fill(codigos[0] ?? '');
    await pulsar(page, 'Entrar');
    await pulsar(page, 'Seguir a la oficina');
    await expect(page).toHaveURL('/');

    await page.goto(enlace);
    await revisarPantalla(page, 'Ya se ha usado o ha caducado');
    await pulsar(page, 'Pedir otro enlace');
    await expect(page).toHaveURL('/contrasena-olvidada');
  },
);

prueba(
  'un código malo no pierde la contraseña, y sin el móvil se puede igual',
  async ({ page, buzon }) => {
    const { codigos } = await crearCuenta();
    await page.goto(await recibirEnlace(page, buzon));
    await page.getByLabel(/^Contraseña/).fill(NUEVA);
    await expect(page.locator('img[src*="kiro-sinmirar"]')).toHaveCSS('opacity', '1');
    await page.getByLabel('Código de 6 cifras').fill('000000');
    await pulsar(page, 'Cambiar la contraseña');

    await expect(page.getByLabel('Código de 6 cifras')).toHaveAccessibleDescription(
      /no es correcto o ya se ha usado/,
    );
    await expect(page.getByLabel('Código de 6 cifras')).toBeFocused();
    await expect(page.getByLabel(/^Contraseña/)).toHaveValue(NUEVA);
    await comprobarQueCabe(page);
    expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

    await pulsar(page, '¿Sin el móvil? Usa uno de recuperación');
    await expect(page.getByLabel('Código de recuperación')).toBeFocused();
    await page.getByLabel('Código de recuperación').fill(codigos[0] ?? '');
    await pulsar(page, 'Cambiar la contraseña');
    await expect(titulo(page)).toContainText('Se han cerrado todas las sesiones');
  },
);

prueba('un correo sin cuenta ve exactamente lo mismo', async ({ page }) => {
  await crearCuenta();
  await pedirEnlace(page);
  const conCuenta = await page.locator('body').innerText();

  await pedirEnlace(page, 'nadie@ejemplo.test');

  expect(await page.locator('body').innerText()).toBe(conCuenta);
});
