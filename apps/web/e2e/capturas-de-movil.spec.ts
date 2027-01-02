import type { RespuestaDeError } from '@oficina/contratos/comun/error-de-api';
import { expect, type Page } from '@playwright/test';

import { OTRO_ACCESO, VARIOS_ACCESOS } from './apoyo/accesos-inventados.js';
import { caducarLasSesiones, volverALaPestana } from './apoyo/caducidad.js';
import { compararEnClaroYOscuro as comparar } from './apoyo/capturas.js';
import { calcularCodigo, calcularCodigoSiguiente } from './apoyo/codigos.js';
import { crearCuenta, prepararCookieDeSesion, reutilizarOCrearCuenta } from './apoyo/cuenta.js';
import { CONTRASENA, CORREO } from './apoyo/datos-inventados.js';
import { perderElDibujo } from './apoyo/dibujo.js';
import { pedirEnlaceDeAlta } from './apoyo/enlace-de-alta.js';
import { dejarDeEstarIdentificada } from './apoyo/identificacion.js';
import { olvidarIntentos } from './apoyo/intentos.js';
import { leerLaClave, pasarAEscribirElCodigo } from './apoyo/primer-codigo.js';
import { prueba } from './apoyo/prueba.js';
import { buscarRotulo, esperarQuieta } from './apoyo/rotulos.js';
import {
  guardarUnDiaCualquiera,
  MEDIODIA,
  TAREA_DE_LA_FICHA,
  vaciarLasTareas,
} from './apoyo/tareas.js';

const MOVIL = {
  viewport: { width: 393, height: 852 },
  isMobile: true,
  hasTouch: true,
  userAgent:
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36',
};
const HOY = new Date('2026-12-31T12:00:00Z');
const PETICION = '0197c9a0-0000-7000-8000-00000000000a';
const ENLACE_INVENTADO = 'a'.repeat(43);

const pulsar = (page: Page, name: string | RegExp) => page.getByRole('button', { name }).click();
const casillas = (page: Page) => page.getByLabel('Código de 6 cifras');
const contrasena = (page: Page) => page.locator('[autocomplete$=password]:visible').last();
const verElTitulo = (page: Page, name: string | RegExp) =>
  expect(page.getByRole('heading', { name }).first()).toBeVisible();

prueba.use(MOVIL);
prueba.beforeEach(async ({ page }) => {
  await olvidarIntentos();
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

prueba('en el móvil, el alta sigue como se aprobó', async ({ page }) => {
  await page.goto(await pedirEnlaceDeAlta());
  await contrasena(page).focus();
  await comparar(page, 'alta-contrasena');
  await contrasena(page).fill(CONTRASENA);
  await pulsar(page, 'Seguir');
  await verElTitulo(page, 'Añade tu móvil');
  const clave = await leerLaClave(page, true);
  await comparar(page, 'alta-clave');
  await pasarAEscribirElCodigo(page, true);
  await expect(casillas(page)).toBeVisible();
  await comparar(page, 'alta-codigo');
  await casillas(page).fill(calcularCodigo(clave));
  await expect(page.getByRole('listitem')).toHaveCount(10);
  await comparar(page, 'alta-codigos');
  await page.reload();
  await expect(page.getByText(/^Todo preparado/)).toBeVisible();
  await comparar(page, 'alta-terminada');
});

prueba('en el móvil, entrar sigue como se aprobó', async ({ page }) => {
  const { codigos } = await crearCuenta();
  await page.goto('/entrar');
  await verElTitulo(page, 'Tu oficina te espera');
  await comparar(page, 'entrar');
  await pulsar(page, 'Entrar');
  await expect(page.getByLabel('Correo')).toBeFocused();
  await comparar(page, 'entrar-con-errores');
  await page.getByLabel('Correo').fill(CORREO);
  await contrasena(page).fill(CONTRASENA);
  await pulsar(page, 'Entrar');
  await casillas(page).focus();
  await comparar(page, 'entrar-codigo');
  await pulsar(page, 'No tengo el móvil');
  await page.getByLabel('Código de recuperación').focus();
  await comparar(page, 'entrar-recuperacion');
  await page.getByLabel('Código de recuperación').fill(codigos[0] ?? '');
  await pulsar(page, 'Entrar');
  await verElTitulo(page, 'Ya estás dentro');
  await comparar(page, 'codigo-usado');
});

prueba('en el móvil, recuperar la contraseña sigue como se aprobó', async ({ page, buzon }) => {
  const { secreto } = await crearCuenta();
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
  await contrasena(page).fill('siete barcos de papel');
  await casillas(page).fill(calcularCodigoSiguiente(secreto));
  await pulsar(page, 'Cambiar la contraseña');
  await verElTitulo(page, /^Se han cerrado todas/);
  await comparar(page, 'contrasena-cambiada');
});

prueba('en el móvil, Seguridad sigue como se aprobó', async ({ page }) => {
  await page.clock.setFixedTime(HOY);
  await page.route('**/api/acceso/accesos?*', (ruta) => ruta.fulfill({ json: VARIOS_ACCESOS }));
  await page.route(`**/api/acceso/accesos/${OTRO_ACCESO.id}`, (ruta) =>
    ruta.fulfill({ json: { ...OTRO_ACCESO, confianza: VARIOS_ACCESOS.elementos[2]?.confianza } }),
  );
  await page.context().addCookies([prepararCookieDeSesion(await crearCuenta())]);
  await page.goto('/configuracion');
  await expect(page.getByText(/^Te quedan/)).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await comparar(page, 'seguridad');
  for (const [boton, nombre] of [
    [/^Cerrar la sesión de/, 'pregunta-cerrar'],
    [/^Olvidar/, 'pregunta-olvidar'],
    ['Cerrar todos los demás', 'pregunta-cerrar-todos'],
  ] as const) {
    await pulsar(page, boton);
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await comparar(page, nombre);
    await pulsar(page, 'Cancelar');
    await expect(page.getByRole('alertdialog')).toBeHidden();
  }
  await page.getByRole('link', { name: /^Un navegador/ }).click();
  await expect(page.getByText('No pide el código')).toBeVisible();
  await comparar(page, 'seguridad-un-dispositivo');
});

prueba('en el móvil, las pantallas de cada cambio siguen como se aprobaron', async ({ page }) => {
  await page.context().addCookies([prepararCookieDeSesion(await crearCuenta())]);
  await page.goto('/configuracion/contrasena');
  await expect(contrasena(page)).toBeFocused();
  await comparar(page, 'cambiar-contrasena');
  await page.goto('/configuracion/movil');
  await verElTitulo(page, 'Cambia de móvil');
  await comparar(page, 'cambiar-de-movil');
  await pulsar(page, 'Empezar');
  await verElTitulo(page, 'Añade el móvil nuevo');
  await comparar(page, 'cambiar-de-movil-clave');
  await pasarAEscribirElCodigo(page, true);
  await expect(casillas(page)).toBeVisible();
  await comparar(page, 'cambiar-de-movil-codigo');
  await page.goto('/configuracion/codigos');
  await verElTitulo(page, 'Crea códigos nuevos');
  await comparar(page, 'crear-codigos');
  await dejarDeEstarIdentificada();
  await pulsar(page, 'Crear los códigos');
  await verElTitulo(page, 'Confirma que eres tú');
  await comparar(page, 'confirma-contrasena');
  await page.getByLabel('Tu contraseña de ahora').fill(CONTRASENA);
  await pulsar(page, 'Seguir');
  await expect(casillas(page)).toBeVisible();
  await comparar(page, 'confirma-codigo');
});

prueba('en el móvil, la oficina sigue como se aprobó', async ({ page }) => {
  await page.clock.setFixedTime(MEDIODIA);
  await vaciarLasTareas();
  await page.context().addCookies([prepararCookieDeSesion(await reutilizarOCrearCuenta())]);
  await page.goto('/');
  await expect(buscarRotulo(page, 'Kiro')).toBeVisible();
  await esperarQuieta(page);
  await comparar(page, 'oficina');
  await pulsar(page, 'Departamentos');
  await expect(page.getByRole('link', { name: 'Pluto y planes' })).toBeVisible();
  await esperarQuieta(page);
  await comparar(page, 'oficina-con-la-lista');
  await page.goto('/gastos');
  await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1');
  await comparar(page, 'oficina-con-panel');
  await caducarLasSesiones();
  await volverALaPestana(page);
  await expect(page.getByLabel('Contraseña', { exact: true })).toBeVisible();
  await comparar(page, 'sesion-caducada');
});

prueba('en el móvil, sin 3D sigue como se aprobó', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.context().addCookies([prepararCookieDeSesion(await reutilizarOCrearCuenta())]);
  await page.goto('/');
  await expect(page.getByRole('alert').getByText('no puede mostrar la vista en 3D')).toBeVisible();
  await comparar(page, 'error-sin-3d');
});

prueba('en el móvil, con la vista en 3D parada sigue como se aprobó', async ({ page }) => {
  await page.context().addCookies([prepararCookieDeSesion(await reutilizarOCrearCuenta())]);
  await page.goto('/');
  await expect(buscarRotulo(page, 'Kiro')).toBeVisible();
  await perderElDibujo(page);
  await expect(page.getByRole('alert').getByText('La vista en 3D se ha parado')).toBeVisible();
  await comparar(page, 'error-vista-detenida');
});

prueba('en el móvil, los errores de un enlace siguen como se aprobaron', async ({ page }) => {
  await page.goto('/alta');
  await verElTitulo(page, /^El enlace no está completo/);
  await comparar(page, 'error-enlace-incompleto');
  await page.goto('/entrar');
  await page.goto(`/alta#${ENLACE_INVENTADO}`);
  await expect(page.getByText('Este enlace lleva aquí siglos')).toBeVisible();
  await comparar(page, 'error-enlace-que-no-vale');
});

for (const [nombre, status, codigo, esperaEnSegundos] of [
  ['fallo-nuestro', 500, 'ERROR_INTERNO', undefined],
  ['sin-permiso', 403, 'ORIGEN_NO_PERMITIDO', undefined],
  ['demasiados-intentos', 429, 'DEMASIADOS_INTENTOS', 600],
] as const) {
  prueba(`en el móvil, el error ${nombre} sigue como se aprobó`, async ({ page }) => {
    const json: RespuestaDeError = {
      codigo,
      mensaje: 'Mensaje inventado.',
      peticionId: PETICION,
      ...(esperaEnSegundos && { esperaEnSegundos }),
    };
    await page.route('**/api/acceso/sesion', (ruta) => ruta.fulfill({ status, json }));
    await page.goto('/');
    await expect(page.locator('[data-personaje] img')).toBeVisible({ timeout: 15_000 });
    await comparar(page, `error-${nombre}`);
  });
}

prueba('en el móvil, los demás errores siguen como se aprobaron', async ({ page }) => {
  await page.route('**/api/acceso/sesion', (ruta) => ruta.abort());
  await page.goto('/');
  await verElTitulo(page, /^No hay conexión/);
  await comparar(page, 'error-sin-conexion');
  await page.unroute('**/api/acceso/sesion');
  await page.context().addCookies([prepararCookieDeSesion(await reutilizarOCrearCuenta())]);
  await page.goto('/no-existe');
  await verElTitulo(page, /no existe/);
  await comparar(page, 'error-no-existe');
  await page.route(/PaginaOficina.*\.js/, (ruta) => ruta.abort());
  await page.goto('/');
  await expect(page.getByText(/Se me ha caído la bandeja/)).toBeVisible();
  await comparar(page, 'error-inesperado');
});

prueba('en el móvil, las tareas, su ficha y el mes siguen como se aprobaron', async ({ page }) => {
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
