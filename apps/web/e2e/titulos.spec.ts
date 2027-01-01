import { expect, type Locator, type Page } from '@playwright/test';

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

const NOMBRE_LARGO = 'Un navegador con un nombre larguísimo en Linux';
const sesion = (sitio: string | null) => ({
  creadaEn: '2026-12-01T10:00:00.000Z',
  ultimoUsoEn: '2026-12-30T21:45:00.000Z',
  sitio,
});
const confianza = {
  id: '0197c9a0-0000-7000-8000-000000000003',
  caducaEn: '2030-01-20T10:00:00.000Z',
};
const otro = {
  id: '0197c9a0-0000-7000-8000-000000000002',
  dispositivo: NOMBRE_LARGO,
  sesion: sesion('cerca de Oviedo, Asturias (aproximado)'),
  confianza: null,
  esElActual: false,
  esDeEsteDispositivo: false,
  otrasDelDispositivo: 0,
};
const VARIOS_ACCESOS = {
  elementos: [
    {
      ...otro,
      id: '0197c9a0-0000-7000-8000-000000000001',
      dispositivo: 'Chrome en Android',
      sesion: sesion(null),
      esElActual: true,
      esDeEsteDispositivo: true,
    },
    otro,
    { ...otro, id: confianza.id, dispositivo: 'Firefox en Linux', sesion: null, confianza },
  ],
  pagina: 1,
  elementosPorPagina: 10,
  totalElementos: 3,
  totalPaginas: 1,
};

const medir = async (elemento: Locator) => {
  const caja = await elemento.boundingBox();
  if (!caja) throw new Error('No se ve');
  return { derecha: caja.x + caja.width, centro: caja.y + caja.height / 2 };
};

const medirElFinalDelTexto = (elemento: Locator) =>
  elemento.evaluate((caja) => {
    const texto = document.createRange();
    texto.selectNodeContents(caja);
    return texto.getBoundingClientRect().right;
  });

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

prueba(
  'a 360 px, las filas de los accesos miden lo mismo y ninguna línea se parte',
  async ({ page }) => {
    const cuenta = await crearCuenta();
    await page.context().addCookies([prepararCookieDeSesion(cuenta)]);
    await page.route('**/api/acceso/accesos?*', (ruta) => ruta.fulfill({ json: VARIOS_ACCESOS }));
    await page.goto('/configuracion');
    const filas = page.getByRole('list', { name: 'Desde dónde has entrado' }).getByRole('listitem');
    await expect(filas).toHaveCount(3);

    const altosDeFila = await filas
      .getByRole('link')
      .evaluateAll((todas) => todas.map((fila) => fila.getBoundingClientRect().height));
    expect(altosDeFila).toEqual([56, 56, 56]);
    const textos = await page.locator('[data-tarjeta] *').evaluateAll((todos) =>
      todos
        .filter(({ childNodes }) =>
          [...childNodes].some((nodo) => nodo.nodeType === 3 && nodo.textContent?.trim()),
        )
        .map((elemento) => {
          const texto = document.createRange();
          texto.selectNodeContents(elemento);
          const alturas = [...texto.getClientRects()].map(({ bottom }) => Math.round(bottom));
          return {
            texto: elemento.textContent,
            estaPartido: Math.max(...alturas) - Math.min(...alturas) > 8,
            estaCortado: [elemento, elemento.parentElement].some(
              (caja) => caja && caja.clientWidth > 0 && caja.scrollWidth > caja.clientWidth,
            ),
          };
        }),
    );
    expect(textos.map(({ texto }) => texto)).toContain('Códigos de recuperación');
    expect(textos.filter(({ estaPartido }) => estaPartido)).toEqual([]);
    expect(textos.filter(({ estaCortado }) => estaCortado).map(({ texto }) => texto)).toEqual([
      NOMBRE_LARGO,
    ]);

    for (const [texto, letra] of [
      ['Este dispositivo', '13px'],
      [/^Te quedan/, '13px'],
      ['Si algún dispositivo no te suena, ciérralo.', '14px'],
    ] as const) {
      await expect(page.getByText(texto)).toHaveCSS('font-size', letra);
    }
    await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toHaveCSS('height', '44px');
    const descripciones = page.locator('[data-tarjeta] section p');
    await expect(descripciones).toHaveCount(2);
    for (const descripcion of await descripciones.all()) {
      await expect(descripcion).toHaveCSS('height', '20px');
    }
  },
);

for (const { width, height, letra, seVeElIcono } of [
  { width: 360, height: 740, letra: '13px', seVeElIcono: false },
  { width: 393, height: 659, letra: '13px', seVeElIcono: true },
  { width: 1440, height: 900, letra: '14px', seVeElIcono: true },
]) {
  prueba(
    `a ${width} px, «Cerrar sesión» va en la línea del título y todo cabe`,
    async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.context().addCookies([prepararCookieDeSesion(await crearCuenta())]);
      await page.route('**/api/acceso/accesos?*', (ruta) =>
        ruta.fulfill({
          json: {
            ...VARIOS_ACCESOS,
            elementos: VARIOS_ACCESOS.elementos.slice(0, 2),
            totalElementos: 2,
          },
        }),
      );
      await page.goto('/configuracion');
      await expect(page.getByRole('button', { name: 'Cerrar todos los demás' })).toBeVisible();
      await expect(page.getByText(/^Te quedan/)).toHaveCSS('font-size', letra);
      const boton = page.getByRole('button', { name: 'Cerrar sesión' });
      const salir = await medir(boton);
      const titulo = await medir(page.getByRole('heading', { level: 1 }));
      const cambiar = await medir(page.getByText('Cambiar', { exact: true }).first());

      expect(await medirElFinalDelTexto(boton)).toBeCloseTo(cambiar.derecha, 0);
      expect(salir.centro).toBeCloseTo(titulo.centro, 0);
      await expect(boton.locator('svg')).toBeVisible({ visible: seVeElIcono });
      const sobra = await page.evaluate(
        () => document.documentElement.scrollHeight - document.documentElement.clientHeight,
      );
      expect(sobra).toBe(0);
    },
  );
}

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
