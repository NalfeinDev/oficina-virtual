import type { TareaGuardada } from '@oficina/contratos/tareas/tarea';
import { expect, type Page } from '@playwright/test';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { volverALaPestana } from './apoyo/caducidad.js';
import { crearCuenta, type Cuenta, prepararCookieDeSesion } from './apoyo/cuenta.js';
import { prueba } from './apoyo/prueba.js';
import {
  guardarTareas,
  inventarTarea,
  leerTareas,
  MEDIODIA,
  MIERCOLES,
  vaciarLasTareas,
} from './apoyo/tareas.js';

const LA_CASILLA_DICE_MAS_DE_LO_QUE_SE_VE = 'label-content-name-mismatch';
const JUEVES = '2027-01-14';

let cuenta: Cuenta;

const buscarPanel = (page: Page) => page.locator('[data-slot=sheet-content]');
const buscarTarea = (page: Page, texto: string) =>
  page.getByRole('button', { name: new RegExp(`^Hecha: ${texto}`) });
const pulsar = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name }).first().click();
const esperarGuardada = (datos: Partial<TareaGuardada>) =>
  expect.poll(() => leerTareas(cuenta)).toContainEqual(expect.objectContaining(datos));

async function abrir(page: Page, ruta = '/coordinacion') {
  await page.goto(ruta);
  await expect(buscarPanel(page)).toHaveCSS('opacity', '1');
}

prueba.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(MEDIODIA);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  cuenta = await crearCuenta();
  await vaciarLasTareas();
  await page.context().addCookies([prepararCookieDeSesion(cuenta)]);
});

prueba('la primera: Kiro invita, se apunta, se completa y se deshace', async ({ page }) => {
  await abrir(page);
  await expect(buscarPanel(page).getByText('Hola, soy Kiro')).toBeVisible();
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

  const campo = buscarPanel(page).getByRole('textbox', { name: 'Apunta algo para hoy' });
  await campo.fill('Llamar al fontanero a las 18');
  await campo.press('Enter');
  await esperarGuardada({ texto: 'Llamar al fontanero', dia: MIERCOLES, hora: '18:00' });

  await page.reload();
  await buscarTarea(page, 'Llamar al fontanero').first().click();
  await esperarGuardada({ texto: 'Llamar al fontanero', hechaEl: MIERCOLES, hechaALas: '12:00' });

  await page.getByRole('tab', { name: /^Hechas/ }).click();
  await page.getByRole('checkbox', { name: /^Llamar al fontanero/ }).click();
  await expect.poll(async () => (await leerTareas(cuenta))[0]?.hechaEl).toBeUndefined();
});

prueba('se mueve arrastrando a otro día, y se deshace', async ({ page, hasTouch }) => {
  prueba.skip(hasTouch, 'con el dedo se prueba en un móvil de verdad');
  await guardarTareas(cuenta, inventarTarea('Regar las plantas'), inventarTarea('Barrer'));
  await abrir(page);
  const jueves = buscarPanel(page).getByRole('button', { name: /^Jueves 14/ });
  await buscarPanel(page).getByText('Barrer').first().dragTo(jueves);
  await esperarGuardada({ texto: 'Barrer', dia: JUEVES, estabaPara: MIERCOLES });

  await pulsar(page, 'Deshacer');
  await esperarGuardada({ texto: 'Barrer', dia: MIERCOLES });
});

prueba('sin arrastrar: se cambia el día y la hora desde su botón', async ({ page }) => {
  await guardarTareas(cuenta, inventarTarea('Barrer', { hora: '18:00' }));
  await abrir(page);
  await pulsar(page, 'Cambiar día y hora: Barrer');
  await page.getByRole('dialog', { name: 'Cambiar día u hora' }).getByText('Mañana').click();
  await expect(page.getByLabel('Lo que acabas de cambiar')).toContainText('Barrer, a mañana');
  await esperarGuardada({ texto: 'Barrer', dia: JUEVES, hora: '18:00' });
});

prueba('una que se repite: primero solo esa, y luego todas', async ({ page }) => {
  const serie = inventarTarea('Yoga', { repeticion: 'semana', repiteDesde: MIERCOLES });
  await guardarTareas(cuenta, serie);
  await abrir(page);
  await pulsar(page, 'Cambiar día y hora: Yoga');
  await page.getByRole('dialog', { name: 'Cambiar día u hora' }).getByText('Mañana').click();
  await esperarGuardada({ id: `${serie.id}@${MIERCOLES}`, dia: JUEVES });
  await esperarGuardada({ id: serie.id, dia: MIERCOLES });

  await pulsar(page, 'Pasar todas al jueves');
  await esperarGuardada({ id: serie.id, dia: JUEVES, repiteDesde: JUEVES });
  await expect.poll(async () => (await leerTareas(cuenta)).length).toBe(1);
});

prueba('la ficha: se cambia el texto y la descripción ahí mismo', async ({ page }) => {
  await guardarTareas(cuenta, inventarTarea('Barrer'));
  await abrir(page);
  await buscarPanel(page).getByRole('button', { name: 'Barrer', exact: true }).first().click();
  const ficha = page.getByRole('region', { name: 'La tarea' });
  await ficha.getByRole('textbox', { name: 'Qué hay que hacer' }).fill('Barrer el patio');
  await ficha.getByRole('button', { name: 'Añadir descripción' }).click();
  await ficha.getByRole('textbox', { name: 'Descripción' }).fill('Con la escoba grande');
  await ficha.getByRole('textbox', { name: 'Descripción' }).blur();
  await esperarGuardada({ texto: 'Barrer el patio', descripcion: 'Con la escoba grande' });
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

  await page.reload();
  await expect(ficha.getByText('Con la escoba grande')).toBeVisible();
});

prueba('el calendario enseña el mes y deja pasar a otro', async ({ page }) => {
  await guardarTareas(
    cuenta,
    inventarTarea('Yoga', { repeticion: 'mes', dia: '2027-01-31', repiteDesde: '2027-01-31' }),
  );
  await page.goto('/calendario');
  await expect(page.getByRole('gridcell', { name: /^Domingo 31 de enero.*Yoga/ })).toBeVisible();
  expect(await buscarFallosDeAccesibilidad(page, [LA_CASILLA_DICE_MAS_DE_LO_QUE_SE_VE])).toEqual(
    [],
  );
  await pulsar(page, 'Mes siguiente');
  await expect(page.getByRole('gridcell', { name: /^Domingo 28 de febrero.*Yoga/ })).toBeVisible();
});

prueba('lo que cambia en otro dispositivo se ve al volver a la pestaña', async ({ page }) => {
  await abrir(page);
  await expect(buscarPanel(page).getByText('Hola, soy Kiro')).toBeVisible();
  await guardarTareas(cuenta, inventarTarea('Desde el móvil'));
  await volverALaPestana(page);
  await expect(buscarTarea(page, 'Desde el móvil').first()).toBeVisible();
});

prueba('sin conexión al guardar: vuelve como estaba y se repite', async ({ page }) => {
  await guardarTareas(cuenta, inventarTarea('Barrer'));
  await abrir(page);
  await expect(buscarTarea(page, 'Barrer').first()).toBeVisible();
  await page.route('**/api/tareas/cambios', (ruta) => ruta.abort());
  await buscarTarea(page, 'Barrer').first().click();
  await expect(page.getByText(/¿probamos otra vez\?$/)).toBeVisible();
  await expect(buscarTarea(page, 'Barrer').first()).toHaveAttribute('aria-pressed', 'false');

  await page.unroute('**/api/tareas/cambios');
  await pulsar(page, 'Probar otra vez');
  await esperarGuardada({ texto: 'Barrer', hechaEl: MIERCOLES });
});

prueba('el tema se cambia desde Configuración', async ({ page }) => {
  await page.goto('/configuracion');
  const oscuro = page.getByRole('radio', { name: 'Oscuro' });
  await oscuro.check({ force: true });
  const leerFondo = () =>
    page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
  await expect.poll(leerFondo).toContain('dark');
});
