import { expect, type Page } from '@playwright/test';

import { calcularCodigo } from './apoyo/codigos.js';
import { crearCuenta, prepararCookieDeSesion } from './apoyo/cuenta.js';
import { CONTRASENA, CORREO } from './apoyo/datos-inventados.js';
import { pedirEnlaceDeAlta } from './apoyo/enlace-de-alta.js';
import { dejarDeEstarIdentificada } from './apoyo/identificacion.js';
import { olvidarIntentos } from './apoyo/intentos.js';
import { leerLaClave, pasarAEscribirElCodigo } from './apoyo/primer-codigo.js';
import { prueba } from './apoyo/prueba.js';

const LETRA_MINIMA = 24;
const MOVIL_ESTRECHO = {
  viewport: { width: 360, height: 740 },
  userAgent:
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36',
};

const pulsar = (page: Page, name: string) => page.getByRole('button', { name }).click();
const casillas = (page: Page) => page.getByLabel('Código de 6 cifras');

async function comprobarElTitulo(page: Page, name: string, nivel = 1) {
  const titulo = page.getByRole('heading', { level: nivel, name, exact: true });
  await expect(titulo).toBeVisible();
  const { lineas, letra } = await titulo.evaluate((elemento) => {
    const texto = document.createRange();
    texto.selectNodeContents(elemento);
    const alturas = [...texto.getClientRects()].map(({ top }) => Math.round(top));
    return {
      lineas: new Set(alturas).size,
      letra: parseFloat(getComputedStyle(elemento).fontSize),
    };
  });
  expect(lineas, `«${name}» ocupa una línea`).toBe(1);
  expect(letra, `la letra de «${name}»`).toBeGreaterThanOrEqual(LETRA_MINIMA);
}

prueba.use(MOVIL_ESTRECHO);
prueba.beforeEach(async ({ page }) => {
  await olvidarIntentos();
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

prueba('a 360 px, ningún título del alta se parte', async ({ page }) => {
  await page.goto(await pedirEnlaceDeAlta());
  await comprobarElTitulo(page, 'Elige tu contraseña');
  await page.getByLabel('Contraseña', { exact: true }).fill(CONTRASENA);
  await pulsar(page, 'Seguir');
  await comprobarElTitulo(page, 'Añade tu móvil');
  const clave = await leerLaClave(page, true);
  await pasarAEscribirElCodigo(page, true);
  await comprobarElTitulo(page, 'Escribe el código');
  await casillas(page).fill(calcularCodigo(clave));
  await comprobarElTitulo(page, 'Guarda tus códigos');
});

prueba('a 360 px, ningún título de la entrada se parte', async ({ page, buzon }) => {
  const { codigos } = await crearCuenta();
  await page.goto('/contrasena-olvidada');
  await comprobarElTitulo(page, 'Contraseña olvidada');
  await page.getByLabel('Correo').fill(CORREO);
  await pulsar(page, 'Enviarme el enlace');
  await page.goto(await buzon.esperarEnlace());
  await comprobarElTitulo(page, 'Elige otra contraseña');

  await page.goto('/entrar');
  await comprobarElTitulo(page, 'Tu oficina te espera');
  await page.getByLabel('Correo').fill(CORREO);
  await page.getByLabel('Contraseña', { exact: true }).fill(CONTRASENA);
  await pulsar(page, 'Entrar');
  await comprobarElTitulo(page, 'Confirma que eres tú');
  await pulsar(page, 'No tengo el móvil');
  await page.getByLabel('Código de recuperación').fill(codigos[0] ?? '');
  await pulsar(page, 'Entrar');
  await comprobarElTitulo(page, 'Ya estás dentro');
});

prueba('a 360 px, ningún título de Configuración se parte', async ({ page }) => {
  const cuenta = await crearCuenta();
  await page.context().addCookies([prepararCookieDeSesion(cuenta)]);
  await page.goto('/configuracion');
  await comprobarElTitulo(page, 'Seguridad');
  await page.goto('/configuracion/contrasena');
  await comprobarElTitulo(page, 'Cambia tu contraseña');
  await page.goto('/configuracion/movil');
  await comprobarElTitulo(page, 'Cambia de móvil');
  await pulsar(page, 'Empezar');
  await comprobarElTitulo(page, 'Añade el móvil nuevo');
  await page.goto('/configuracion/codigos');
  await comprobarElTitulo(page, 'Crea códigos nuevos');
  await dejarDeEstarIdentificada();
  await pulsar(page, 'Crear los códigos');
  await comprobarElTitulo(page, 'Confirma que eres tú', 2);
});
