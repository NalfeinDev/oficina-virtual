import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import type { Entorno } from '../../configuracion/entorno.js';
import { BuzonDePruebas } from '../../../pruebas/apoyo/buzon-de-pruebas.js';
import { TIPOS_DE_AVISO } from '../../modulos/acceso/reglas/carta-de-aviso.js';
import { enviarEjemplos } from './enviar-ejemplos.js';

const VARIABLES = {
  DIRECCION: '127.0.0.1',
  PUERTO: '3000',
  BD_CONTRASENA_APP: 'inventada',
  CLAVES_DE_CIFRADO: `1:${'a'.repeat(64)}`,
  PIMIENTAS: `1:${'b'.repeat(64)}`,
  CORREO_SALIENTE: 'smtps://oficina:inventada@correo.ejemplo.test',
  CORREO_REMITENTE: 'oficina@ejemplo.test',
  CORREO_DE_CONTACTO: 'ayuda@ejemplo.test',
  NOMBRE_DE_CONTACTO: 'Leo',
  ORIGEN_PUBLICO: 'http://localhost:5173',
};
const LAS_QUE_NO_SON_AVISOS = 2;
const LAS_REPETIDAS_CON_OTROS_DATOS = 2;
const AVISOS_SIN_SITIO = 2;

const servidores: unknown[] = [];
let buzon: BuzonDePruebas;

function CorreoFalso({ CORREO_SALIENTE }: Entorno) {
  servidores.push(CORREO_SALIENTE);
  return buzon;
}

vi.mock('../../infraestructura/correo-saliente/correo-por-smtp.js', () => ({
  CorreoPorSmtp: CorreoFalso,
}));

beforeEach(() => {
  servidores.length = 0;
  buzon = new BuzonDePruebas();
  vi.stubGlobal('fetch', async () =>
    Response.json({
      messages: buzon.cartas
        .map(({ asunto }, posicion) => ({ ID: `id-${posicion}`, Subject: asunto }))
        .toReversed(),
    }),
  );
});

afterEach(() => vi.unstubAllGlobals());

async function ejecutar(variables: Record<string, string> = VARIABLES) {
  const dicho: string[] = [];
  const haIdoBien = await enviarEjemplos(variables, (linea) => dicho.push(linea));
  return { haIdoBien, dicho: dicho.join('\n') };
}

it('manda uno de cada a Mailpit, aunque haya otro servidor configurado, y dice dónde verlos', async () => {
  const { haIdoBien, dicho } = await ejecutar();

  expect(haIdoBien).toBe(true);
  expect(servidores).toEqual([
    { servidor: '127.0.0.1', puerto: 1025, conTls: false, exigirStartTls: false },
  ]);
  expect(buzon.cartas).toHaveLength(
    TIPOS_DE_AVISO.length + LAS_QUE_NO_SON_AVISOS + LAS_REPETIDAS_CON_OTROS_DATOS,
  );
  expect(new Set(buzon.cartas.map(({ para }) => para))).toEqual(new Set(['ejemplo@ejemplo.test']));
  expect(dicho).toContain('Ignacio te ha preparado una oficina\n  http://localhost:8025/view/id-0');
  expect(new Set(dicho.match(/id-\d+/g)).size).toBe(buzon.cartas.length);
  const conSitio = buzon.cartas.filter(({ texto }) => texto.includes('cerca de Oviedo, Asturias'));
  expect(conSitio).toHaveLength(
    TIPOS_DE_AVISO.length - AVISOS_SIN_SITIO + LAS_REPETIDAS_CON_OTROS_DATOS,
  );
  expect(buzon.cartas.at(-2)?.texto).toContain('Dónde: desde 3 sitios, el último cerca de');
  expect(buzon.cartas.at(-1)?.texto).toContain('Te quedan solo 2: crea otros en Configuración.');
});

it('fuera de desarrollo no manda nada', async () => {
  const { haIdoBien, dicho } = await ejecutar({
    ...VARIABLES,
    ORIGEN_PUBLICO: 'https://oficina.test',
    PROXIES_DE_CONFIANZA: '10.0.0.1',
  });

  expect(haIdoBien).toBe(false);
  expect(dicho).toContain('solo funciona en desarrollo');
  expect(buzon.cartas).toEqual([]);
});

it.each([
  ['no llega', async () => Response.json({ messages: [] }), 'no ha llegado'],
  ['no contesta', () => Promise.reject(new TypeError('fetch failed')), 'fetch failed'],
])('si Mailpit %s, lo dice', async (_caso, contestar, mensaje) => {
  vi.stubGlobal('fetch', contestar);

  const { haIdoBien, dicho } = await ejecutar();

  expect(haIdoBien).toBe(false);
  expect(dicho).toContain(mensaje);
  expect(dicho).toContain('¿Está en marcha Mailpit?');
});
