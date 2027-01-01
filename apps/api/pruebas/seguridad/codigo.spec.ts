import { expect, it } from 'vitest';

import { PrismaService } from '../../src/infraestructura/prisma/prisma.service.js';
import { UsuariasRepository } from '../../src/modulos/acceso/usuarias.repository.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import { leerCookiesNuevas } from '../apoyo/cookies.js';
import { codigoDe, CONTRASENA, otroCodigo, type UsuariaDePruebas } from '../fabricas/usuaria.js';

const INTERVALO = 30_000;
const MINUTO = 60_000;

const api = prepararApiConBase();

async function pedirPaso(usuaria: UsuariaDePruebas = api.usuaria, cookies: string[] = []) {
  const respuesta = await api.enviar(
    '/acceso/entrar',
    { correo: usuaria.correo, contrasena: CONTRASENA },
    { cookies },
  );
  expect(respuesta.body).toEqual({ siguiente: 'codigo' });
  return `__Host-paso=${leerCookiesNuevas(respuesta)['__Host-paso']}`;
}

const escribirCodigo = (codigo: string, ...cookies: string[]) =>
  api.enviar('/acceso/codigo', { codigo, confiar: false }, { cookies });

const codigoActual = () => codigoDe(api.usuaria, api.ahora);

async function contarSesiones(): Promise<number | null> {
  const { rowCount } = await api.base.query('SELECT 1 FROM sesiones');
  return rowCount;
}

it('abre la sesión con los atributos de cookie previstos', async () => {
  const respuesta = await escribirCodigo(codigoActual(), await pedirPaso());

  expect(respuesta.status).toBe(204);
  const cabeceras = [respuesta.headers['set-cookie'] ?? []].flat();
  const sesion = cabeceras.find((cabecera) => cabecera.startsWith('__Host-sesion='));
  expect(sesion?.split('; ').filter((atributo) => !atributo.startsWith('Expires'))).toEqual([
    expect.stringMatching(/^__Host-sesion=[\w-]{43}$/),
    'Max-Age=2592000',
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=Lax',
  ]);
  expect(leerCookiesNuevas(respuesta)).not.toHaveProperty('__Host-dispositivo');
});

it('en la base solo queda el hash de la sesión, y queda identificada del todo', async () => {
  const respuesta = await escribirCodigo(codigoActual(), await pedirPaso());
  const identificador = leerCookiesNuevas(respuesta)['__Host-sesion'];

  const { rows } = await api.base.query('SELECT * FROM sesiones');

  expect(rows).toMatchObject([{ usuaria_id: api.usuaria.id, verificada_en: api.ahora }]);
  expect(JSON.stringify([rows, api.lineas])).not.toContain(identificador);
});

it('sin el código no hay sesión, y con el paso intermedio no se lee ningún dato', async () => {
  const paso = await pedirPaso();
  const valor = paso.slice(paso.indexOf('=') + 1);

  expect((await api.leer('/acceso/sesion', [paso])).status).toBe(401);
  expect((await api.leer('/acceso/sesion', [`__Host-sesion=${valor}`])).status).toBe(401);
  expect(await contarSesiones()).toBe(0);
});

it('sin el paso intermedio, o con uno inventado, el código no sirve', async () => {
  for (const cookies of [[], ['__Host-paso=inventado']]) {
    const respuesta = await escribirCodigo(codigoActual(), ...cookies);
    expect(respuesta.status).toBe(401);
    expect(respuesta.body.codigo).toBe('PASO_CADUCADO');
  }
});

it('el mismo código no sirve otra vez, y el siguiente sí', async () => {
  const codigo = codigoActual();
  await escribirCodigo(codigo, await pedirPaso());

  const paso = await pedirPaso();
  const repetido = await escribirCodigo(codigo, paso);
  expect(repetido.status).toBe(401);
  expect(repetido.body).toMatchObject({
    codigo: 'CODIGO_YA_USADO',
    mensaje: 'Ese código ya se ha usado. Espera al siguiente, tarda menos de 30 segundos.',
  });

  api.pasar(INTERVALO);
  expect((await escribirCodigo(codigoActual(), paso)).status).toBe(204);
});

it('sin haber acertado la contraseña, nada dice que un código ya se ha usado', async () => {
  const codigo = codigoActual();
  await escribirCodigo(codigo, await pedirPaso());
  const fallida = await api.enviar('/acceso/entrar', {
    correo: api.usuaria.correo,
    contrasena: 'cinco patos en bicicleta',
  });

  expect(fallida.headers['set-cookie']).toBeUndefined();
  for (const probado of [codigo, otroCodigo(codigo)]) {
    expect((await escribirCodigo(probado)).body.codigo).toBe('PASO_CADUCADO');
  }
});

it('un código ya usado también cuenta como intento', async () => {
  const codigo = codigoActual();
  await escribirCodigo(codigo, await pedirPaso());
  await escribirCodigo(codigo, await pedirPaso());

  const { rows } = await api.base.query('SELECT fallos FROM accesos_pendientes');
  expect(rows).toEqual([{ fallos: 1 }]);
});

it('el mismo código a la vez abre una sola sesión, con el mismo paso o con dos', async () => {
  const paso = await pedirPaso();
  const otroPaso = await pedirPaso();
  const codigo = codigoActual();

  const respuestas = await Promise.all([
    escribirCodigo(codigo, paso),
    escribirCodigo(codigo, paso),
    escribirCodigo(codigo, otroPaso),
  ]);

  const estados = respuestas.map(({ status }) => status);
  expect(estados.toSorted((uno, otro) => uno - otro)).toEqual([204, 401, 401]);
  expect(await contarSesiones()).toBe(1);
});

it('la base tampoco deja gastar dos veces el mismo intervalo, ni uno anterior', async () => {
  const usuarias = api.aplicacion.get(UsuariasRepository, { strict: false });
  const prisma = api.aplicacion.get(PrismaService, { strict: false });
  const gastar = (intervalo: bigint) => usuarias.gastarIntervalo(api.usuaria.id, intervalo, prisma);

  expect(await gastar(100n)).toBe(true);
  expect(await gastar(100n)).toBe(false);
  expect(await gastar(99n)).toBe(false);
  expect(await gastar(101n)).toBe(true);
});

it('un código caducado o de otra cuenta se rechaza', async () => {
  const otra = await api.crearOtraUsuaria();
  const paso = await pedirPaso();
  const viejo = codigoDe(api.usuaria, new Date(api.ahora.getTime() - 2 * INTERVALO));

  expect((await escribirCodigo(viejo, paso)).body.codigo).toBe('CODIGO_NO_VALIDO');
  expect((await escribirCodigo(codigoDe(otra, api.ahora), paso)).body.codigo).toBe(
    'CODIGO_NO_VALIDO',
  );
});

it.each(['', '12345', '1234567', 'abcdef'])(
  'el código «%s» responde 400 y no cuenta como intento',
  async (codigo) => {
    const paso = await pedirPaso();

    const respuesta = await escribirCodigo(codigo, paso);

    expect(respuesta.status).toBe(400);
    expect(Object.keys(respuesta.body.campos)).toEqual(['codigo']);
    const { rows } = await api.base.query('SELECT fallos FROM accesos_pendientes');
    expect(rows).toEqual([{ fallos: 0 }]);
  },
);

it('saber la contraseña no da intentos sin fin: los códigos malos cierran el paso y la cuenta', async () => {
  const paso = await pedirPaso();
  const malo = otroCodigo(codigoActual());
  for (let i = 0; i < 5; i += 1) expect((await escribirCodigo(malo, paso)).status).toBe(401);

  expect((await escribirCodigo(codigoActual(), paso)).body.codigo).toBe('PASO_CADUCADO');
  const deNuevo = await api.enviar('/acceso/entrar', {
    correo: api.usuaria.correo,
    contrasena: CONTRASENA,
  });
  expect(deNuevo.status).toBe(429);

  api.pasar(INTERVALO);
  const pasoNuevo = await pedirPaso();
  expect((await escribirCodigo(malo, pasoNuevo)).status).toBe(401);
  expect((await escribirCodigo(codigoActual(), pasoNuevo)).body.esperaEnSegundos).toBe(60);
});

it('el paso vale justo antes de los 5 minutos y no al cumplirlos', async () => {
  const paso = await pedirPaso();
  api.pasar(5 * MINUTO - 1);
  expect((await escribirCodigo('000000', paso)).body.codigo).not.toBe('PASO_CADUCADO');

  api.pasar(1);
  expect((await escribirCodigo(codigoActual(), paso)).body.codigo).toBe('PASO_CADUCADO');
});

it('al volver a entrar cambia el identificador y la sesión anterior se cierra', async () => {
  const primera = await escribirCodigo(codigoActual(), await pedirPaso());
  const antigua = `__Host-sesion=${leerCookiesNuevas(primera)['__Host-sesion']}`;
  api.pasar(INTERVALO);

  const segunda = await escribirCodigo(
    codigoActual(),
    await pedirPaso(undefined, [antigua]),
    antigua,
  );
  const nueva = `__Host-sesion=${leerCookiesNuevas(segunda)['__Host-sesion']}`;

  expect(nueva).not.toBe(antigua);
  expect((await api.leer('/acceso/sesion', [antigua])).status).toBe(401);
  expect((await api.leer('/acceso/sesion', [nueva])).body).toEqual({
    nombre: 'Vera',
    correo: api.usuaria.correo,
    quedanCodigosDeRecuperacion: 0,
    estaIdentificada: true,
  });
});

it('con la cookie de una sesión caducada se puede entrar, y el identificador cambia', async () => {
  const primera = await escribirCodigo(codigoActual(), await pedirPaso());
  const caducada = `__Host-sesion=${leerCookiesNuevas(primera)['__Host-sesion']}`;
  api.pasar(8 * 24 * 60 * MINUTO);
  expect((await api.leer('/acceso/sesion', [caducada])).status).toBe(401);

  const paso = await pedirPaso(undefined, [caducada]);
  const segunda = await escribirCodigo(codigoActual(), paso, caducada);

  const nueva = `__Host-sesion=${leerCookiesNuevas(segunda)['__Host-sesion']}`;
  expect(nueva).not.toBe(caducada);
  expect((await api.leer('/acceso/sesion', [nueva])).status).toBe(200);
  expect(await contarSesiones()).toBe(1);
});

it('si falla la auditoría no se abre la sesión ni se gasta el código', async () => {
  const paso = await pedirPaso();
  await api.base.query('REVOKE INSERT ON auditoria FROM oficina_app');
  await api.base.query(
    'REVOKE INSERT (id, usuaria_id, accion, resultado, peticion_id) ON auditoria FROM oficina_app',
  );
  try {
    expect((await escribirCodigo(codigoActual(), paso)).status).toBe(500);
    expect(await contarSesiones()).toBe(0);
  } finally {
    await api.base.query(
      'GRANT INSERT (id, usuaria_id, accion, resultado, peticion_id) ON auditoria TO oficina_app',
    );
  }

  expect((await escribirCodigo(codigoActual(), paso)).status).toBe(204);
});

it('ni el código ni los identificadores llegan a los registros', async () => {
  const paso = await pedirPaso();
  const codigo = codigoActual();
  await escribirCodigo(codigo, paso);

  const registrado = JSON.stringify(api.lineas.map((linea) => ({ ...linea, time: '' })));
  expect(registrado).not.toContain(paso.slice(paso.indexOf('=') + 1));
  expect(registrado).not.toContain(`"${codigo}"`);
});
