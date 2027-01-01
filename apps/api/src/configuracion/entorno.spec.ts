import { describe, expect, it } from 'vitest';

import { ErrorDeEntorno, leerEntorno } from './entorno.js';

const ENTORNO_VALIDO = {
  DIRECCION: '127.0.0.1',
  PUERTO: '3000',
  BD_CONTRASENA_APP: 'inventada',
  CLAVES_DE_CIFRADO: `1:${'a'.repeat(64)}`,
  PIMIENTAS: `1:${'b'.repeat(64)}`,
  CORREO_SALIENTE: 'smtp://127.0.0.1:1025',
  CORREO_REMITENTE: 'oficina@ejemplo.test',
  CORREO_DE_CONTACTO: 'ayuda@ejemplo.test',
  NOMBRE_DE_CONTACTO: 'Leo',
  ORIGEN_PUBLICO: 'https://oficina.test',
  PROXIES_DE_CONFIANZA: '10.0.0.1',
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
      CLAVES_DE_CIFRADO: { versionActual: 1, claves: expect.any(Map) },
      PIMIENTAS: { versionActual: 1, claves: expect.any(Map) },
      CORREO_SALIENTE: {
        servidor: '127.0.0.1',
        puerto: 1025,
        conTls: false,
        exigirStartTls: false,
      },
      CORREO_REMITENTE: 'oficina@ejemplo.test',
      CORREO_DE_CONTACTO: 'ayuda@ejemplo.test',
      NOMBRE_DE_CONTACTO: 'Leo',
      DIRECCION: '127.0.0.1',
      PUERTO: 3000,
      BD_PUERTO: 5433,
      BD_CONTRASENA_APP: 'inventada',
      ORIGEN_PUBLICO: 'https://oficina.test',
      PROXIES_DE_CONFIANZA: ['10.0.0.1'],
    });
  });

  it.each([
    'DIRECCION',
    'PUERTO',
    'BD_CONTRASENA_APP',
    'CLAVES_DE_CIFRADO',
    'PIMIENTAS',
    'CORREO_SALIENTE',
    'CORREO_REMITENTE',
    'CORREO_DE_CONTACTO',
    'NOMBRE_DE_CONTACTO',
    'ORIGEN_PUBLICO',
  ])('dice que falta %s, tanto ausente como vacía', (nombre) => {
    const mensaje = `Revisa las variables de entorno. Falta ${nombre}.`;

    expect(mensajeDeError({ ...ENTORNO_VALIDO, [nombre]: undefined })).toBe(mensaje);
    expect(mensajeDeError({ ...ENTORNO_VALIDO, [nombre]: '' })).toBe(mensaje);
  });

  it('nombra todas las que faltan a la vez', () => {
    expect(mensajeDeError({})).toBe(
      'Revisa las variables de entorno. Falta DIRECCION. Falta PUERTO. ' +
        'Falta BD_CONTRASENA_APP. Falta CLAVES_DE_CIFRADO. Falta PIMIENTAS. ' +
        'Falta CORREO_SALIENTE. Falta CORREO_REMITENTE. Falta CORREO_DE_CONTACTO. Falta NOMBRE_DE_CONTACTO. Falta ORIGEN_PUBLICO.',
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

  it.each([
    [
      'smtps://vera%40ejemplo.test:a%3Ab@correo.test',
      {
        servidor: 'correo.test',
        puerto: 465,
        conTls: true,
        exigirStartTls: false,
        credenciales: { user: 'vera@ejemplo.test', pass: 'a:b' },
      },
    ],
    [
      'smtp://correo.test',
      { servidor: 'correo.test', puerto: 587, conTls: false, exigirStartTls: true },
    ],
  ])('fuera de este equipo, el correo sale siempre cifrado: %s', (direccion, servidor) => {
    expect(leerEntorno({ ...ENTORNO_VALIDO, CORREO_SALIENTE: direccion }).CORREO_SALIENTE).toEqual(
      servidor,
    );
  });

  it.each([
    'https://correo.test',
    'correo.test:25',
    'smtps://correo.test/ruta',
    'smtps://correo.test?tls=no',
    'smtps://solo-usuario@correo.test',
    'smtps://vera:%E0%A4@correo.test',
  ])('rechaza el servidor de correo "%s" sin mostrarlo', (direccion) => {
    expect(mensajeDeError({ ...ENTORNO_VALIDO, CORREO_SALIENTE: direccion })).toBe(
      'Revisa las variables de entorno. CORREO_SALIENTE no es válida.',
    );
  });

  it('la clave actual es la de versión más alta, en cualquier orden', () => {
    const claves = `9:${'9'.repeat(64)},10:${'a'.repeat(64)},2:${'2'.repeat(64)}`;

    const { versionActual, claves: leidas } = leerEntorno({
      ...ENTORNO_VALIDO,
      CLAVES_DE_CIFRADO: claves,
    }).CLAVES_DE_CIFRADO;

    expect(versionActual).toBe(10);
    expect([...leidas.keys()]).toEqual([9, 10, 2]);
    expect(leidas.get(10)?.export().toString('hex')).toBe('a'.repeat(64));
  });

  it.each([
    ['sin versión', 'a'.repeat(64)],
    ['versión 0', `0:${'a'.repeat(64)}`],
    ['versión 256', `256:${'a'.repeat(64)}`],
    ['clave corta', `1:${'a'.repeat(63)}`],
    ['clave larga', `1:${'a'.repeat(65)}`],
    ['coma de más', `1:${'a'.repeat(64)},`],
    ['versión repetida', `1:${'a'.repeat(64)},1:${'b'.repeat(64)}`],
    ['clave repetida', `1:${'a'.repeat(64)},2:${'a'.repeat(64)}`],
  ])('rechaza las claves de cifrado mal puestas, sin mostrarlas: %s', (_caso, claves) => {
    expect(mensajeDeError({ ...ENTORNO_VALIDO, CLAVES_DE_CIFRADO: claves })).toBe(
      'Revisa las variables de entorno. CLAVES_DE_CIFRADO no es válida.',
    );
  });

  it.each([undefined, ''])('publicada con https no arranca sin saber su proxy: %o', (proxies) => {
    expect(mensajeDeError({ ...ENTORNO_VALIDO, PROXIES_DE_CONFIANZA: proxies })).toBe(
      'Revisa las variables de entorno. Falta PROXIES_DE_CONFIANZA: es la IP del proxy, ' +
        'y sin ella todas las visitas contarían como una sola.',
    );
  });

  it.each(['81.2.69.142', '2001:db8::1'])('en desarrollo se puede fingir la IP %s', (ip) => {
    const local = { ORIGEN_PUBLICO: 'http://localhost:5173', IP_DE_PRUEBA: ip };

    expect(leerEntorno({ ...ENTORNO_VALIDO, ...local }).IP_DE_PRUEBA).toBe(ip);
  });

  it('vacía es como no ponerla, también en producción', () => {
    expect(leerEntorno({ ...ENTORNO_VALIDO, IP_DE_PRUEBA: '' }).IP_DE_PRUEBA).toBeUndefined();
  });

  it.each([
    ['https://oficina.test', '81.2.69.142'],
    ['https://localhost:5173', '81.2.69.142'],
    ['http://localhost:5173', 'valor-secreto'],
  ])('con el origen %s no arranca con la IP de prueba "%s"', (origen, ip) => {
    const variables = { ...ENTORNO_VALIDO, ORIGEN_PUBLICO: origen, IP_DE_PRUEBA: ip };

    expect(mensajeDeError(variables)).toBe(
      'Revisa las variables de entorno. IP_DE_PRUEBA no es válida: ' +
        'tiene que ser una IP, y solo sirve en desarrollo. En producción, quítala.',
    );
  });

  it('en local no hace falta ningún proxy', () => {
    const local = { ORIGEN_PUBLICO: 'http://localhost:5173', PROXIES_DE_CONFIANZA: '' };

    expect(leerEntorno({ ...ENTORNO_VALIDO, ...local }).PROXIES_DE_CONFIANZA).toEqual([]);
  });

  it('separa por comas los servidores de confianza', () => {
    const proxies = '10.0.0.1,fd00::/8';

    expect(
      leerEntorno({ ...ENTORNO_VALIDO, PROXIES_DE_CONFIANZA: proxies }).PROXIES_DE_CONFIANZA,
    ).toEqual(['10.0.0.1', 'fd00::/8']);
  });

  it.each([
    '203.0.113.7,2001:db8::1',
    '10.0.0.0/8,10.1.2.0/24',
    '172.16.0.0/12,172.31.255.0/24',
    '203.0.113.7,192.168.1.0/24',
    '127.0.0.0/8',
    'fc00::/7,fd12:3456::/32,fe80::/10',
  ])('admite IP sueltas y rangos privados: "%s"', (proxies) => {
    expect(
      leerEntorno({ ...ENTORNO_VALIDO, PROXIES_DE_CONFIANZA: proxies }).PROXIES_DE_CONFIANZA,
    ).toEqual(proxies.split(','));
  });

  it.each([
    'true',
    '1',
    '*',
    '10.0.0.1;10.0.0.2',
    '0.0.0.0/0',
    '10.0.0.0/7',
    '172.16.0.0/11',
    '172.32.0.0/16',
    '192.168.0.0/15',
    '203.0.113.0/24',
    '::/0',
    '2001:db8::/32',
    'fc00::/6',
    '::ffff:0:0/96',
    '10.0.0.1,203.0.113.0/24',
  ])('no admite confiar en cualquiera, y dice por qué: "%s"', (proxies) => {
    expect(mensajeDeError({ ...ENTORNO_VALIDO, PROXIES_DE_CONFIANZA: proxies })).toBe(
      'Revisa las variables de entorno. PROXIES_DE_CONFIANZA no es válida: ' +
        'solo admite IP sueltas o rangos de una red privada. ' +
        'Con un rango público, cualquiera de él podría fingir desde dónde entra.',
    );
  });

  it('rechaza una dirección que no es una IP', () => {
    expect(mensajeDeError({ ...ENTORNO_VALIDO, DIRECCION: 'valor-secreto' })).toBe(
      'Revisa las variables de entorno. DIRECCION no es válida.',
    );
  });
});
