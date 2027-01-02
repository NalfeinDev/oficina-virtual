import { expect, it } from 'vitest';

import { esquemaAccesos, esquemaIdentificador } from './accesos-abiertos.js';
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

it('de un acceso no sale el hash de ningún identificador', () => {
  const sesion = { creadaEn: FECHA, ultimoUsoEn: FECHA, sitio: null };
  const confianza = { id: ID, caducaEn: FECHA };
  const acceso = {
    id: ID,
    dispositivo: 'Safari en iPhone',
    sesion,
    confianza,
    esElActual: true,
    esDeEsteDispositivo: true,
    otrasDelDispositivo: 0,
  };
  const conHash = { identificadorHash: 'interno' };

  expect(esquemaAccesos.safeParse(enUnaPagina(acceso)).success).toBe(true);
  for (const conAlgoDeMas of [
    { ...acceso, ...conHash },
    { ...acceso, sesion: { ...sesion, ...conHash } },
    { ...acceso, confianza: { ...confianza, ...conHash } },
  ]) {
    expect(esquemaAccesos.safeParse(enUnaPagina(conAlgoDeMas)).success).toBe(false);
  }
});
