import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ContrasenasFiltradasService } from '../../src/infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { PrismaService } from '../../src/infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from '../../src/modulos/acceso/auditoria.repository.js';
import { CierreDelCodigoService } from '../../src/modulos/acceso/cierre-del-codigo.service.js';
import { IntentosRepository } from '../../src/modulos/acceso/intentos.repository.js';
import { crearTotp } from '../../src/modulos/acceso/reglas/totp.js';
import { SegundoFactorService } from '../../src/modulos/acceso/segundo-factor.service.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import type { Navegador } from '../apoyo/navegador.js';
import { crearEnlace } from '../fabricas/enlace.js';
import { codigoDe, CONTRASENA, otroCodigo } from '../fabricas/usuaria.js';

const NUEVA = 'siete barcos de papel';
const MINUTO = 60_000;
const MEDIO_MINUTO = 30_000;

const api = prepararApiConBase();

beforeEach(() => {
  vi.spyOn(
    api.aplicacion.get(ContrasenasFiltradasService, { strict: false }),
    'estaFiltrada',
  ).mockResolvedValue(false);
});

afterEach(() => vi.restoreAllMocks());

const leerAsuntos = async () => (await api.leerCartas()).map(({ asunto }) => asunto);
const cambiar = (navegador: Navegador, contrasena = NUEVA) =>
  navegador.cambiar('/contrasena', { contrasena });
const identificar = (navegador: Navegador, contrasena = CONTRASENA) =>
  navegador.enviar('/identificar-de-nuevo', {
    contrasena,
    codigo: codigoDe(api.usuaria, api.ahora),
  });
const generar = (secreto: string) =>
  crearTotp(secreto).generate({ timestamp: api.ahora.getTime() });

async function empezarCambioDeMovil(navegador: Navegador) {
  const { status, body } = await navegador.enviar('/segundo-factor');
  expect(status).toBe(200);
  return String(body.secreto);
}

const confirmar = (navegador: Navegador, codigo: string) =>
  navegador.enviar('/segundo-factor/confirmar', { codigo });

it('cambiar la contraseña echa a los demás dispositivos y conserva solo esta sesión', async () => {
  const otro = await api.entrarDelTodo({ confiar: true });
  const este = await api.entrarOtraVez();
  const identificadorAnterior = este.cookies['__Host-sesion'];

  expect((await cambiar(este)).status).toBe(204);

  expect((await este.leer('/sesion')).status).toBe(200);
  expect(este.cookies['__Host-sesion']).not.toBe(identificadorAnterior);
  expect((await otro.leer('/sesion')).status).toBe(401);
  expect(await api.contar('sesiones')).toBe(1);
  expect(await api.contar('dispositivos_confianza')).toBe(0);
  const datos = { correo: api.usuaria.correo, contrasena: NUEVA };
  expect((await otro.enviar('/entrar', datos)).body).toEqual({ siguiente: 'codigo' });
  expect((await leerAsuntos()).at(-1)).toBe('La contraseña de tu oficina ha cambiado');
});

it('un paso a medias con la contraseña antigua deja de valer', async () => {
  const este = await api.entrarDelTodo();
  const aMedias = api.navegador();
  await aMedias.enviar('/entrar', { correo: api.usuaria.correo, contrasena: CONTRASENA });
  await cambiar(este);
  api.pasar(MEDIO_MINUTO);

  const codigo = codigoDe(api.usuaria, api.ahora);
  expect((await aMedias.enviar('/codigo', { codigo, confiar: false })).body.codigo).toBe(
    'PASO_CADUCADO',
  );
});

it.each([
  ['la misma', CONTRASENA],
  ['una con su nombre', 'vera y sus barcos'],
  ['una de 14 caracteres', 'a'.repeat(14)],
  ['una de 129 caracteres', 'a'.repeat(129)],
  ['una vacía', ''],
])('no admite %s', async (_caso, contrasena) => {
  const { status, body } = await cambiar(await api.entrarDelTodo(), contrasena);

  expect(status).toBe(400);
  expect(Object.keys(body.campos)).toEqual(['contrasena']);
});

it.each([
  ['recuperar_contrasena', '/contrasena/restablecer'],
  ['alta', '/alta/abrir'],
] as const)('al cambiarla deja de valer un enlace pendiente: %s', async (tipo, ruta) => {
  const este = await api.entrarDelTodo();
  const secreto = await crearEnlace(api.aplicacion, api.usuaria.id, tipo);
  expect((await cambiar(este)).status).toBe(204);
  api.pasar(MEDIO_MINUTO);

  const nueva = { codigo: codigoDe(api.usuaria, api.ahora), contrasena: 'nueve nubes de algodon' };
  const datos = tipo === 'alta' ? { secreto } : { secreto, ...nueva };
  expect((await api.navegador().enviar(ruta, datos)).body.codigo).toBe('ENLACE_NO_VALIDO');
});

it('no admite una filtrada', async () => {
  const este = await api.entrarDelTodo();
  vi.spyOn(
    api.aplicacion.get(ContrasenasFiltradasService, { strict: false }),
    'estaFiltrada',
  ).mockResolvedValueOnce(true);

  expect(Object.keys((await cambiar(este)).body.campos)).toEqual(['contrasena']);
});

it('doble clic: un solo cambio y un solo correo', async () => {
  const este = await api.entrarDelTodo();

  const respuestas = await Promise.all([cambiar(este), cambiar(este)]);

  expect(respuestas.filter(({ status }) => status === 204)).toHaveLength(1);
  const cambios = (await leerAsuntos()).filter((asunto) => asunto.includes('contraseña'));
  expect(cambios).toHaveLength(1);
});

it('desde dos sesiones a la vez gana una, y la otra queda cerrada', async () => {
  const una = await api.entrarDelTodo();
  const otra = await api.entrarOtraVez();

  const cambios = await Promise.all([cambiar(una), cambiar(otra, 'nueve nubes de algodon')]);

  const estados = [(await una.leer('/sesion')).status, (await otra.leer('/sesion')).status];
  expect(estados.toSorted((a, b) => a - b)).toEqual([200, 401]);
  expect(cambios.map(({ status }) => status === 204)).toEqual(
    estados.map((estado) => estado === 200),
  );
});

it('si falla la auditoría no cambia nada, ni se cierran sesiones, ni se avisa', async () => {
  const otra = await api.entrarDelTodo();
  const este = await api.entrarOtraVez();
  await api.leerCartas();
  api.buzon.cartas.length = 0;
  const auditoria = api.aplicacion.get(AuditoriaRepository, { strict: false });
  vi.spyOn(auditoria, 'anotar').mockRejectedValueOnce(new Error('sin auditoría'));

  expect((await cambiar(este)).status).toBe(500);

  expect((await otra.leer('/sesion')).status).toBe(200);
  expect((await este.leer('/sesion')).status).toBe(200);
  expect(await leerAsuntos()).toEqual([]);
  expect((await cambiar(este)).status).toBe(204);
});

it('lo sensible vale a los 4:59 de identificarse y no a los 5:00', async () => {
  const este = await api.entrarDelTodo();
  api.pasar(5 * MINUTO - 1000);
  expect((await este.enviar('/segundo-factor')).status).toBe(200);
  api.pasar(1000);

  for (const { status, body } of [
    await cambiar(este),
    await este.enviar('/segundo-factor'),
    await confirmar(este, '123456'),
    await este.enviar('/codigos-recuperacion'),
  ]) {
    expect({ status, codigo: body.codigo }).toEqual({
      status: 403,
      codigo: 'HAY_QUE_IDENTIFICARSE',
    });
  }
  expect((await identificar(este)).status).toBe(204);
  expect((await cambiar(este)).status).toBe(204);
});

it('el dispositivo de confianza no se salta la identificación', async () => {
  const navegador = await api.entrarDelTodo({ confiar: true });
  await navegador.enviar('/entrar', { correo: api.usuaria.correo, contrasena: CONTRASENA });

  expect((await cambiar(navegador)).status).toBe(403);
  expect((await navegador.leer('/sesion')).body.estaIdentificada).toBe(false);
});

it('identificarse exige las dos cosas, no admite el código ya usado y suma fallos', async () => {
  const este = await api.entrarDelTodo();
  expect((await identificar(este)).body.codigo).toBe('CODIGO_YA_USADO');
  expect((await identificar(este, NUEVA)).body.codigo).toBe('IDENTIFICACION_NO_VALIDA');
  api.pasar(MEDIO_MINUTO);
  expect((await identificar(este, NUEVA)).body.codigo).toBe('IDENTIFICACION_NO_VALIDA');

  const { rows } = await api.base.query(
    "SELECT fallos FROM intentos_acceso WHERE tipo = 'identificacion'",
  );
  expect(rows).toEqual([{ fallos: 3 }]);
  await identificar(este, NUEVA);
  expect((await identificar(este, NUEVA)).body.codigo).toBe('SESION_CERRADA');
});

it('con la contraseña buena y con la mala se hace el mismo trabajo', async () => {
  const este = await api.entrarDelTodo();
  const buscar = <T>(servicio: new (...argumentos: never[]) => T) =>
    api.aplicacion.get(servicio, { strict: false });
  const pasos = [
    vi.spyOn(buscar(SegundoFactorService), 'gastar'),
    vi.spyOn(buscar(SegundoFactorService), 'acabaDeUsarse'),
    vi.spyOn(buscar(CierreDelCodigoService), 'sumarFallo'),
    vi.spyOn(buscar(CierreDelCodigoService), 'estaCerrado'),
    vi.spyOn(buscar(IntentosRepository), 'guardar'),
    vi.spyOn(buscar(PrismaService), '$transaction'),
  ];
  const malo = otroCodigo(codigoDe(api.usuaria, api.ahora));
  const medir = async (contrasena: string) => {
    for (const paso of pasos) paso.mockClear();
    const { body } = await este.enviar('/identificar-de-nuevo', { contrasena, codigo: malo });
    return { codigo: body.codigo, veces: pasos.map(({ mock }) => mock.calls.length) };
  };

  const conLaBuena = await medir(CONTRASENA);

  expect(conLaBuena.veces).not.toContain(0);
  expect(await medir(NUEVA)).toEqual(conLaBuena);
});

it('con la contraseña mala no se gasta el código bueno', async () => {
  const este = await api.entrarDelTodo();
  api.pasar(MEDIO_MINUTO);
  expect((await identificar(este, NUEVA)).body.codigo).toBe('IDENTIFICACION_NO_VALIDA');

  expect((await identificar(este)).status).toBe(204);
});

it('cambiar la contraseña o el móvil gasta la confirmación', async () => {
  const este = await api.entrarDelTodo();
  expect((await cambiar(este)).status).toBe(204);
  expect((await este.leer('/sesion')).body.estaIdentificada).toBe(false);
  expect((await este.enviar('/segundo-factor')).body.codigo).toBe('HAY_QUE_IDENTIFICARSE');
  api.pasar(MEDIO_MINUTO);
  expect((await identificar(este, NUEVA)).status).toBe(204);

  const secreto = await empezarCambioDeMovil(este);
  expect((await confirmar(este, generar(secreto))).status).toBe(200);

  expect((await este.enviar('/codigos-recuperacion')).body.codigo).toBe('HAY_QUE_IDENTIFICARSE');
  expect((await cambiar(este, 'nueve nubes de algodon')).body.codigo).toBe('HAY_QUE_IDENTIFICARSE');
});

it('el móvil nuevo vale, el viejo no, y los demás dispositivos caen', async () => {
  const otro = await api.entrarDelTodo({ confiar: true });
  const este = await api.entrarOtraVez();
  const secreto = await empezarCambioDeMovil(este);

  expect((await confirmar(este, generar(secreto))).status).toBe(200);

  expect((await este.leer('/sesion')).status).toBe(200);
  expect((await otro.leer('/sesion')).status).toBe(401);
  expect((await leerAsuntos()).at(-1)).toBe('El código del móvil de tu oficina ha cambiado');
  api.pasar(MEDIO_MINUTO);
  const entrando = api.navegador();
  const datos = { correo: api.usuaria.correo, contrasena: CONTRASENA };
  await entrando.enviar('/entrar', datos);
  const viejo = { codigo: codigoDe(api.usuaria, api.ahora), confiar: false };
  expect((await entrando.enviar('/codigo', viejo)).status).toBe(401);
  const nuevo = { codigo: generar(secreto), confiar: false };
  expect((await entrando.enviar('/codigo', nuevo)).status).toBe(204);
});

it('hasta confirmar sigue valiendo el viejo, y un código suyo no confirma', async () => {
  const este = await api.entrarDelTodo();
  await empezarCambioDeMovil(este);
  api.pasar(MEDIO_MINUTO);

  const respuesta = await confirmar(este, codigoDe(api.usuaria, api.ahora));

  expect(respuesta.body.codigo).toBe('CODIGO_NO_VALIDO');
  await expect(api.entrarDelTodo()).resolves.toBeDefined();
});

it('empezar otra vez anula el secreto anterior', async () => {
  const este = await api.entrarDelTodo();
  const primero = await empezarCambioDeMovil(este);
  const pasoAnterior = este.cookies['__Host-paso'] ?? '';
  const segundo = await empezarCambioDeMovil(este);

  expect((await confirmar(este, generar(primero))).body.codigo).toBe('CODIGO_NO_VALIDO');
  const pasoNuevo = este.cookies['__Host-paso'] ?? '';
  este.cookies['__Host-paso'] = pasoAnterior;
  expect((await confirmar(este, generar(primero))).body.codigo).toBe('CAMBIO_CADUCADO');
  este.cookies['__Host-paso'] = pasoNuevo;
  expect((await confirmar(este, generar(segundo))).status).toBe(200);
});

it('el cambio de móvil caduca a los 10 minutos y a los 5 fallos', async () => {
  const este = await api.entrarDelTodo();
  const secreto = await empezarCambioDeMovil(este);
  api.pasar(10 * MINUTO);
  await identificar(este);
  expect((await confirmar(este, generar(secreto))).body.codigo).toBe('CAMBIO_CADUCADO');

  const otro = await empezarCambioDeMovil(este);
  for (let i = 0; i < 5; i += 1) await confirmar(este, otroCodigo(generar(otro)));
  expect((await confirmar(este, generar(otro))).body.codigo).toBe('CAMBIO_CADUCADO');
});

it('sin código, o con letras, no confirma y no cuenta como fallo', async () => {
  const este = await api.entrarDelTodo();
  const secreto = await empezarCambioDeMovil(este);
  for (const codigo of ['', '12345', 'abcdef', '', '12345']) {
    const { status, body } = await confirmar(este, codigo);
    expect([status, Object.keys(body.campos)]).toEqual([400, ['codigo']]);
  }

  expect((await confirmar(este, generar(secreto))).status).toBe(200);
});

it('si la sesión se cierra a mitad del cambio, al volver se empieza con otro secreto', async () => {
  const este = await api.entrarDelTodo();
  const primero = await empezarCambioDeMovil(este);
  await este.enviar('/salir');
  api.pasar(MEDIO_MINUTO);
  await este.enviar('/entrar', { correo: api.usuaria.correo, contrasena: CONTRASENA });
  const codigo = codigoDe(api.usuaria, api.ahora);
  expect((await este.enviar('/codigo', { codigo, confiar: false })).status).toBe(204);

  expect((await confirmar(este, generar(primero))).body.codigo).toBe('CAMBIO_CADUCADO');
  const segundo = await empezarCambioDeMovil(este);
  expect(segundo).not.toBe(primero);
  expect((await confirmar(este, generar(segundo))).status).toBe(200);
});

it('dos confirmaciones a la vez, un solo cambio', async () => {
  const este = await api.entrarDelTodo();
  const codigo = generar(await empezarCambioDeMovil(este));

  const respuestas = await Promise.all([confirmar(este, codigo), confirmar(este, codigo)]);

  expect(respuestas.filter(({ status }) => status === 200)).toHaveLength(1);
  expect(await api.contar('codigos_recuperacion')).toBe(10);
});

it('el cambio de otra usuaria no se puede confirmar', async () => {
  const este = await api.entrarDelTodo();
  const propia = api.usuaria;
  api.usuaria = await api.crearOtraUsuaria();
  const otra = await api.entrarDelTodo();
  api.usuaria = propia;
  const codigo = generar(await empezarCambioDeMovil(otra));
  este.cookies['__Host-paso'] = otra.cookies['__Host-paso'] ?? '';

  expect((await confirmar(este, codigo)).body.codigo).toBe('CAMBIO_CADUCADO');
});

async function crearCodigos(navegador: Navegador): Promise<string[]> {
  const { status, body } = await navegador.enviar('/codigos-recuperacion');
  expect(status).toBe(200);
  return body.codigos;
}

async function entrarSinMovil(codigo: string) {
  const navegador = api.navegador();
  await navegador.enviar('/entrar', { correo: api.usuaria.correo, contrasena: CONTRASENA });
  const { status } = await navegador.enviar('/codigo', { codigo, confiar: false });
  return { navegador, status };
}

it('un código de recuperación entra una vez, avisa y dice cuántos quedan', async () => {
  const [codigo = ''] = await crearCodigos(await api.entrarDelTodo());
  const escrito = codigo.toLowerCase().replaceAll('-', ' ');

  const { navegador, status } = await entrarSinMovil(escrito);

  expect(status).toBe(204);
  expect((await navegador.leer('/sesion')).body.quedanCodigosDeRecuperacion).toBe(9);
  expect((await leerAsuntos()).at(-1)).toBe('Se ha usado uno de tus códigos de recuperación');
  expect((await entrarSinMovil(codigo)).status).toBe(401);
});

it('el mismo código de recuperación, dos veces a la vez, abre una sola sesión', async () => {
  const [codigo = ''] = await crearCodigos(await api.entrarDelTodo());

  const intentos = await Promise.all([entrarSinMovil(codigo), entrarSinMovil(codigo)]);

  expect(intentos.map(({ status }) => status).toSorted((a, b) => a - b)).toEqual([204, 401]);
});

it('valen los diez, y al crear otros los anteriores dejan de valer', async () => {
  const sesion = await api.entrarDelTodo();
  const primeros = await crearCodigos(sesion);
  const segundos = await crearCodigos(sesion);

  expect((await entrarSinMovil(primeros[0] ?? '')).status).toBe(401);
  for (const codigo of segundos) {
    api.pasar(MINUTO);
    expect((await entrarSinMovil(codigo)).status).toBe(204);
  }
});

it('los códigos de otra usuaria no valen', async () => {
  const propia = api.usuaria;
  api.usuaria = await api.crearOtraUsuaria();
  const [ajeno = ''] = await crearCodigos(await api.entrarDelTodo());
  api.usuaria = propia;

  expect((await entrarSinMovil(ajeno)).status).toBe(401);
  expect((await entrarSinMovil('0123-4567-89AB')).status).toBe(401);
});

it('al cambiar de móvil los códigos de antes dejan de valer y se dan diez nuevos', async () => {
  const este = await api.entrarDelTodo();
  const [antiguo = ''] = await crearCodigos(este);
  const secreto = await empezarCambioDeMovil(este);
  expect((await confirmar(este, otroCodigo(generar(secreto)))).status).toBe(401);
  expect((await entrarSinMovil(antiguo)).status).toBe(204);
  const [, otroAntiguo = ''] = await crearCodigos(este);

  const { codigos } = (await confirmar(este, generar(secreto))).body;

  expect(codigos).toHaveLength(10);
  expect((await entrarSinMovil(otroAntiguo)).status).toBe(401);
  expect((await entrarSinMovil(codigos[0])).status).toBe(204);
  const cartas = JSON.stringify(await api.leerCartas());
  for (const codigo of codigos) expect(cartas).not.toContain(codigo);
});

it('si falla el cambio de móvil, siguen valiendo el viejo y sus códigos', async () => {
  const este = await api.entrarDelTodo();
  const [codigo = ''] = await crearCodigos(este);
  const secreto = await empezarCambioDeMovil(este);
  await api.leerCartas();
  api.buzon.cartas.length = 0;
  const auditoria = api.aplicacion.get(AuditoriaRepository, { strict: false });
  vi.spyOn(auditoria, 'anotar').mockRejectedValueOnce(new Error('sin auditoría'));

  expect((await confirmar(este, generar(secreto))).status).toBe(500);

  expect(await leerAsuntos()).toEqual([]);
  expect((await este.leer('/sesion')).status).toBe(200);
  expect((await entrarSinMovil(codigo)).status).toBe(204);
  await expect(api.entrarOtraVez()).resolves.toBeDefined();
});

it('las peticiones de otra web no gastan los límites por hora', async () => {
  const sesion = await api.entrarDelTodo();
  for (let i = 0; i < 5; i += 1) {
    const origen = 'https://malo.test';
    const ajena = await api.enviar('/acceso/codigos-recuperacion', {}, { origen });
    expect(ajena.status).toBe(403);
  }

  await expect(crearCodigos(sesion)).resolves.toHaveLength(10);
});

it('si falla al crear códigos, los anteriores siguen valiendo', async () => {
  const sesion = await api.entrarDelTodo();
  const [codigo = ''] = await crearCodigos(sesion);
  const auditoria = api.aplicacion.get(AuditoriaRepository, { strict: false });
  vi.spyOn(auditoria, 'anotar').mockRejectedValueOnce(new Error('sin auditoría'));

  expect((await sesion.enviar('/codigos-recuperacion')).status).toBe(500);
  expect((await entrarSinMovil(codigo)).status).toBe(204);
});
