import { expect, it } from 'vitest';

import {
  esquemaDispositivosDeConfianza,
  esquemaIdentificador,
  esquemaSesionesAbiertas,
} from './accesos-abiertos.js';
import {
  esquemaCambiarContrasena,
  esquemaConfirmarSegundoFactor,
  esquemaContrasenaOlvidada,
  esquemaIdentificarse,
  esquemaRestablecer,
} from './cuenta.js';

const NUEVA = 'siete barcos de papel';
const ID = '0197c9a0-0000-7000-8000-000000000000';
const enUnaPagina = (elemento: object) => ({
  elementos: [elemento],
  pagina: 1,
  elementosPorPagina: 10,
  totalElementos: 1,
  totalPaginas: 1,
});
const FECHA = '2026-12-01T10:00:00.000Z';

it('el correo olvidado se escribe como sea y llega igual', () => {
  expect(esquemaContrasenaOlvidada.parse({ correo: ' Vera@Ejemplo.test ' })).toEqual({
    correo: 'vera@ejemplo.test',
  });
});

it('para restablecer valen un código del móvil o uno de recuperación', () => {
  for (const codigo of ['123456', 'ABCD1234WXYZ']) {
    const datos = { secreto: 'secreto', codigo, contrasena: NUEVA };
    expect(esquemaRestablecer.parse(datos)).toEqual(datos);
  }
});

it.each([
  [esquemaContrasenaOlvidada, { correo: '' }],
  [esquemaRestablecer, { secreto: 'secreto', contrasena: NUEVA }],
  [esquemaRestablecer, { secreto: 'secreto', codigo: '123456', contrasena: 'corta' }],
  [esquemaIdentificarse, { contrasena: '', codigo: '123456' }],
  [esquemaCambiarContrasena, { contrasena: NUEVA, usuariaId: ID }],
  [esquemaConfirmarSegundoFactor, { codigo: 'ABCD1234WXYZ' }],
  [esquemaIdentificador, { id: '1' }],
])('rechaza lo que no encaja: %#', (esquema, datos) => {
  expect(esquema.safeParse(datos).success).toBe(false);
});

it('de una sesión o un dispositivo no sale el hash de su identificador', () => {
  const sesion = {
    id: ID,
    dispositivo: 'Safari en iPhone',
    sitio: null,
    creadaEn: FECHA,
    ultimoUsoEn: FECHA,
    esLaActual: true,
    esDeEsteDispositivo: true,
    otrasDelDispositivo: 0,
  };
  const dispositivo = {
    id: ID,
    nombre: 'Safari en iPhone',
    creadoEn: FECHA,
    caducaEn: FECHA,
    esEste: true,
    otrasSesiones: 0,
  };

  expect(esquemaSesionesAbiertas.safeParse(enUnaPagina(sesion)).success).toBe(true);
  expect(esquemaDispositivosDeConfianza.safeParse(enUnaPagina(dispositivo)).success).toBe(true);
  for (const [esquema, elemento] of [
    [esquemaSesionesAbiertas, sesion],
    [esquemaDispositivosDeConfianza, dispositivo],
  ] as const) {
    const conHash = enUnaPagina({ ...elemento, identificadorHash: 'interno' });
    expect(esquema.safeParse(conHash).success).toBe(false);
  }
});
