import { describe, expect, it } from 'vitest';

import { ErrorDeEntorno, leerEntorno } from './entorno.js';

const ENTORNO_VALIDO = { DIRECCION: '127.0.0.1', PUERTO: '3000' };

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
    });
  });

  it.each(['DIRECCION', 'PUERTO'])('dice que falta %s, tanto ausente como vacía', (nombre) => {
    const mensaje = `Revisa las variables de entorno. Falta ${nombre}.`;

    expect(mensajeDeError({ ...ENTORNO_VALIDO, [nombre]: undefined })).toBe(mensaje);
    expect(mensajeDeError({ ...ENTORNO_VALIDO, [nombre]: '' })).toBe(mensaje);
  });

  it('nombra todas las que faltan a la vez', () => {
    expect(mensajeDeError({})).toBe(
      'Revisa las variables de entorno. Falta DIRECCION. Falta PUERTO.',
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

  it('rechaza una dirección que no es una IP', () => {
    expect(mensajeDeError({ ...ENTORNO_VALIDO, DIRECCION: 'valor-secreto' })).toBe(
      'Revisa las variables de entorno. DIRECCION no es válida.',
    );
  });
});
