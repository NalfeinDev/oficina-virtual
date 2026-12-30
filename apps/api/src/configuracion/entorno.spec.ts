import { describe, expect, it } from 'vitest';

import { ErrorDeEntorno, leerEntorno } from './entorno.js';

const ENTORNO_VALIDO = {
  DIRECCION: '127.0.0.1',
  PUERTO: '3000',
  BD_CONTRASENA_APP: 'inventada',
  ORIGEN_PUBLICO: 'https://oficina.test',
};

function mensajeDeError(variables: Record<string, string | undefined>): string {
  try {
    leerEntorno(variables);
  } catch (error) {
    if (error instanceof ErrorDeEntorno) return error.message;
    throw error;
  }
  throw new Error('Se esperaba un ErrorDeEntorno');
}

describe('leerEntorno', () => {
  it('devuelve los valores ya convertidos e ignora las variables ajenas', () => {
    expect(leerEntorno({ ...ENTORNO_VALIDO, HOME: '/inventado' })).toEqual({
      DIRECCION: '127.0.0.1',
      PUERTO: 3000,
      BD_PUERTO: 5433,
      BD_CONTRASENA_APP: 'inventada',
      ORIGEN_PUBLICO: 'https://oficina.test',
      PROXIES_DE_CONFIANZA: [],
    });
  });

  it.each(['DIRECCION', 'PUERTO', 'BD_CONTRASENA_APP', 'ORIGEN_PUBLICO'])(
    'dice que falta %s, tanto ausente como vacía',
    (nombre) => {
      const mensaje = `Revisa las variables de entorno. Falta ${nombre}.`;

      expect(mensajeDeError({ ...ENTORNO_VALIDO, [nombre]: undefined })).toBe(mensaje);
      expect(mensajeDeError({ ...ENTORNO_VALIDO, [nombre]: '' })).toBe(mensaje);
    },
  );

  it('nombra todas las que faltan a la vez', () => {
    expect(mensajeDeError({})).toBe(
      'Revisa las variables de entorno. Falta DIRECCION. Falta PUERTO. ' +
        'Falta BD_CONTRASENA_APP. Falta ORIGEN_PUBLICO.',
    );
  });

  it.each(['1', '65535'])('acepta el puerto límite %s', (puerto) => {
    expect(leerEntorno({ ...ENTORNO_VALIDO, PUERTO: puerto }).PUERTO).toBe(Number(puerto));
  });

  it.each(['0', '65536', '-1', '30.5', '0x10', ' ', 'valor-secreto'])(
    'rechaza el puerto "%s" sin mostrar su valor',
    (puerto) => {
      expect(mensajeDeError({ ...ENTORNO_VALIDO, PUERTO: puerto })).toBe(
        'Revisa las variables de entorno. PUERTO no es válida.',
      );
    },
  );

  it.each(['https://oficina.test:8443', 'http://localhost:5173'])(
    'acepta el origen %s',
    (origen) => {
      expect(leerEntorno({ ...ENTORNO_VALIDO, ORIGEN_PUBLICO: origen }).ORIGEN_PUBLICO).toBe(
        origen,
      );
    },
  );

  it.each([
    'http://oficina.test',
    'http://localhost.malo.test',
    'https://oficina.test/',
    'https://oficina.test/ruta',
    'oficina.test',
    'ftp://oficina.test',
    'null',
  ])('rechaza el origen "%s"', (origen) => {
    expect(mensajeDeError({ ...ENTORNO_VALIDO, ORIGEN_PUBLICO: origen })).toBe(
      'Revisa las variables de entorno. ORIGEN_PUBLICO no es válida.',
    );
  });

  it('separa por comas los servidores de confianza', () => {
    const proxies = '10.0.0.1,fd00::/8';

    expect(
      leerEntorno({ ...ENTORNO_VALIDO, PROXIES_DE_CONFIANZA: proxies }).PROXIES_DE_CONFIANZA,
    ).toEqual(['10.0.0.1', 'fd00::/8']);
  });

  it.each(['true', '1', '*', '10.0.0.1;10.0.0.2'])(
    'no admite confiar en cualquiera: "%s"',
    (proxies) => {
      expect(mensajeDeError({ ...ENTORNO_VALIDO, PROXIES_DE_CONFIANZA: proxies })).toBe(
        'Revisa las variables de entorno. PROXIES_DE_CONFIANZA no es válida.',
      );
    },
  );

  it('rechaza una dirección que no es una IP', () => {
    expect(mensajeDeError({ ...ENTORNO_VALIDO, DIRECCION: 'valor-secreto' })).toBe(
      'Revisa las variables de entorno. DIRECCION no es válida.',
    );
  });
});
