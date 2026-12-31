import { describe, expect, it } from 'vitest';

import {
  describirFallo,
  elegirFalloDePantalla,
  leerErrorDelCampo,
  redactarError,
} from './contar-fallos';
import { ErrorDeApi } from './error-de-api';

const PETICION_ID = '0f8fad5b-d9cb-469f-a165-70867728950e';

describe('describirFallo', () => {
  it.each([
    ['SIN_CONEXION', 'sinConexion'],
    ['RESPUESTA_FALLIDA', 'sinConexion'],
    ['RESPUESTA_INVALIDA', 'inesperado'],
    ['ORIGEN_NO_PERMITIDO', 'sinPermiso'],
    ['SIN_SESION', 'sesionCaducada'],
  ] as const)('%s abre la pantalla «%s», sin código', (codigo, fallo) => {
    const error = new ErrorDeApi(codigo, { peticionId: PETICION_ID });

    expect(describirFallo(error)).toEqual({ fallo });
  });

  it('un fallo nuestro lleva el número de la petición', () => {
    expect(describirFallo(new ErrorDeApi('ERROR_INTERNO', { peticionId: PETICION_ID }))).toEqual({
      fallo: 'falloNuestro',
      identificador: PETICION_ID,
    });
  });

  it('demasiados intentos lleva la espera', () => {
    const error = new ErrorDeApi('DEMASIADOS_INTENTOS', { esperaEnSegundos: 30 });

    expect(describirFallo(error)).toEqual({ fallo: 'demasiadosIntentos', esperaEnSegundos: 30 });
  });

  it('lo que no viene de la API es inesperado', () => {
    expect(describirFallo(new Error('detalle'))).toEqual({ fallo: 'inesperado' });
  });
});

it.each([
  ['ERROR_INTERNO', true],
  ['DEMASIADAS_PETICIONES', true],
  ['SIN_CONEXION', false],
  ['CREDENCIALES_NO_VALIDAS', false],
] as const)('%s tapa el formulario: %s', (codigo, loTapa) => {
  expect(elegirFalloDePantalla(new ErrorDeApi(codigo)) !== undefined).toBe(loTapa);
});

describe('redactarError', () => {
  it('usa el mensaje de la API', () => {
    expect(redactarError(new ErrorDeApi('SERVICIO_OCUPADO', { mensaje: 'Un momento.' }))).toBe(
      'Un momento.',
    );
  });

  it('sin conexión, tranquiliza: lo escrito no se pierde', () => {
    expect(redactarError(new ErrorDeApi('SIN_CONEXION'))).toContain('sigue aquí');
  });

  it('nunca enseña el detalle de un error que no conoce', () => {
    expect(redactarError(new Error('detalle interno'))).toMatch(/^Algo no ha ido bien/);
    expect(redactarError(new ErrorDeApi('RESPUESTA_INVALIDA'))).toMatch(/^Algo no ha ido bien/);
  });
});

it('lee el error de un campo, y nada si no lo hay', () => {
  const error = new ErrorDeApi('DATOS_NO_VALIDOS', { campos: { contrasena: ['Elige otra.'] } });

  expect(leerErrorDelCampo(error, 'contrasena')).toBe('Elige otra.');
  expect(leerErrorDelCampo(error, 'correo')).toBeUndefined();
  expect(leerErrorDelCampo(null, 'correo')).toBeUndefined();
});
