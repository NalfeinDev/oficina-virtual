import { afterEach, expect, it, vi } from 'vitest';

import { LimpiezaService } from '../../src/modulos/acceso/limpieza.service.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import { codigoDe, CONTRASENA, otroCodigo } from '../fabricas/usuaria.js';

const MALA = 'cinco patos en bicicleta';
const QUINCE_MINUTOS = 15 * 60 * 1000;

const MINUTO = 60 * 1000;
const VARIOS_FALLOS = 'Varios intentos fallidos de entrar en tu oficina';
const SIGUEN = 'Siguen intentando entrar en tu oficina';
const LA_SABEN = 'Alguien sabe la contraseña de tu oficina';

const api = prepararApiConBase();

afterEach(() => vi.restoreAllMocks());

const leerAsuntos = async () => (await api.leerCartas()).map(({ asunto }) => asunto);

it('entrar con el código avisa del dispositivo, sin datos de más', async () => {
  await api.entrarDelTodo();

  const [carta, ...otras] = await api.leerCartas();
  expect(otras).toEqual([]);
  expect(carta?.para).toBe(api.usuaria.correo);
  expect(carta?.texto).toContain('Desde: Safari en iPhone');
  expect(carta?.texto).toContain('martes, 1 de diciembre de 2026, 11:00 (hora de Madrid)');
  for (const dato of [CONTRASENA, codigoDe(api.usuaria, api.ahora), api.usuaria.correo]) {
    expect(carta?.texto).not.toContain(dato);
  }
});

it('entrar desde un dispositivo de confianza no avisa', async () => {
  const navegador = await api.entrarDelTodo({ confiar: true });
  await api.leerCartas();
  api.buzon.cartas.length = 0;

  const datos = { correo: api.usuaria.correo, contrasena: CONTRASENA };
  expect((await navegador.enviar('/entrar', datos)).body).toEqual({ siguiente: 'oficina' });
  expect(await leerAsuntos()).toEqual([]);
});

it('diez fallos el mismo día dan un solo aviso', async () => {
  const datos = { correo: api.usuaria.correo, contrasena: MALA };
  for (let i = 0; i < 10; i += 1) {
    expect((await api.enviar('/acceso/entrar', datos)).status).toBe(401);
    api.pasar(i < 4 ? 0 : QUINCE_MINUTOS);
  }

  expect(await leerAsuntos()).toEqual([VARIOS_FALLOS]);
});

it('si el ataque sigue, un resumen al día con cuántos intentos ha habido', async () => {
  const datos = { correo: api.usuaria.correo, contrasena: MALA };
  for (let i = 0; i < 5; i += 1) await api.enviar('/acceso/entrar', datos);
  for (let hora = 1; hora <= 48; hora += 1) {
    api.pasar(60 * MINUTO);
    const respuesta = await api.enviar('/acceso/entrar', datos, { ip: `203.0.113.${hora}` });
    expect(respuesta.status).toBe(401);
  }

  const cartas = await api.leerCartas();
  expect(cartas.map(({ asunto }) => asunto)).toEqual([VARIOS_FALLOS, SIGUEN, SIGUEN]);
  for (const { texto } of cartas.slice(1)) expect(texto).toContain('Ha habido 24 intentos');
});

it('si el ataque para antes de un día, el resumen sale igual con la tarea diaria', async () => {
  const limpieza = api.aplicacion.get(LimpiezaService, { strict: false });
  const datos = { correo: api.usuaria.correo, contrasena: MALA };
  for (let i = 0; i < 5; i += 1) await api.enviar('/acceso/entrar', datos);
  for (let hora = 1; hora <= 20; hora += 1) {
    api.pasar(60 * MINUTO);
    await api.enviar('/acceso/entrar', datos, { ip: `203.0.113.${hora}` });
  }
  await limpieza.limpiar();
  expect(await leerAsuntos()).toEqual([VARIOS_FALLOS]);

  api.pasar(28 * 60 * MINUTO);
  await limpieza.limpiar();
  await limpieza.limpiar();

  const [, resumen, ...otros] = await api.leerCartas();
  expect(otros).toEqual([]);
  expect(resumen?.asunto).toBe(SIGUEN);
  expect(resumen?.texto).toContain('Ha habido 20 intentos');
  expect(resumen?.texto).toContain('miércoles, 2 de diciembre de 2026, 7:00');
});

it('diez fallos a la vez, también uno solo', async () => {
  const datos = { correo: api.usuaria.correo, contrasena: MALA };
  await Promise.all(Array.from({ length: 10 }, () => api.enviar('/acceso/entrar', datos)));

  expect(await leerAsuntos()).toHaveLength(1);
});

it('un correo que no existe no avisa a nadie', async () => {
  const datos = { correo: 'nadie@ejemplo.test', contrasena: MALA };
  for (let i = 0; i < 5; i += 1) await api.enviar('/acceso/entrar', datos);

  expect(await leerAsuntos()).toEqual([]);
});

it('si el correo tarda, la respuesta no espera', async () => {
  const { promise, resolve } = Promise.withResolvers<void>();
  vi.spyOn(api.buzon, 'enviar').mockReturnValue(promise);

  const navegador = await api.entrarDelTodo();
  expect((await navegador.leer('/sesion')).status).toBe(200);
  resolve();
});

async function fallarElCodigo(): Promise<void> {
  const navegador = api.navegador();
  const datos = { correo: api.usuaria.correo, contrasena: CONTRASENA };
  await navegador.enviar('/entrar', datos);
  const codigo = otroCodigo(codigoDe(api.usuaria, api.ahora));
  expect((await navegador.enviar('/codigo', { codigo, confiar: false })).status).toBe(401);
}

const fallarLaContrasena = () =>
  api.enviar('/acceso/entrar', { correo: api.usuaria.correo, contrasena: MALA });

it('con la contraseña buena, un código mal tecleado no avisa y el segundo sí', async () => {
  await fallarElCodigo();
  expect(await leerAsuntos()).toEqual([]);

  await fallarElCodigo();
  expect(await leerAsuntos()).toEqual([LA_SABEN]);
});

it('como mucho avisa una vez al día, aunque se siga probando', async () => {
  await fallarElCodigo();
  await fallarElCodigo();
  for (let i = 0; i < 3; i += 1) {
    api.pasar(QUINCE_MINUTOS);
    await fallarElCodigo();
  }
  expect(await leerAsuntos()).toEqual([LA_SABEN]);

  api.pasar(24 * 60 * MINUTO);
  await fallarElCodigo();
  await fallarElCodigo();
  expect(await leerAsuntos()).toEqual([LA_SABEN, LA_SABEN]);
});

it('varios códigos malos a la vez, un solo aviso', async () => {
  await Promise.all(Array.from({ length: 4 }, fallarElCodigo));

  expect(await leerAsuntos()).toEqual([LA_SABEN]);
});

it('entrar bien entre medias hace que un despiste suelto no avise', async () => {
  await fallarElCodigo();
  await api.entrarDelTodo();
  api.pasar(MINUTO);
  await fallarElCodigo();

  expect(await leerAsuntos()).not.toContain(LA_SABEN);
});

it('cada fallo avisa de lo suyo: el quinto dice si era la contraseña o el código', async () => {
  for (let i = 0; i < 4; i += 1) await fallarLaContrasena();
  await fallarElCodigo();
  expect(await leerAsuntos()).toEqual([LA_SABEN]);

  api.pasar(24 * 60 * MINUTO);
  for (let i = 0; i < 5; i += 1) await fallarLaContrasena();
  expect(await leerAsuntos()).toEqual([LA_SABEN, VARIOS_FALLOS]);
});

it('al identificarse de nuevo se distingue igual', async () => {
  const navegador = await api.entrarDelTodo();
  await api.leerCartas();
  api.buzon.cartas.length = 0;
  const identificar = (contrasena: string) => {
    const codigo = otroCodigo(codigoDe(api.usuaria, api.ahora));
    return navegador.enviar('/identificar-de-nuevo', { contrasena, codigo });
  };
  await identificar(MALA);
  await identificar(MALA);
  expect(await leerAsuntos()).toEqual([]);

  await identificar(CONTRASENA);
  await identificar(CONTRASENA);
  expect(await leerAsuntos()).toEqual([LA_SABEN]);
});

it('crear códigos de recuperación avisa, sin llevarlos dentro', async () => {
  const navegador = await api.entrarDelTodo();
  await api.leerCartas();
  api.buzon.cartas.length = 0;

  const { codigos } = (await navegador.enviar('/codigos-recuperacion')).body;

  const [carta, ...otras] = await api.leerCartas();
  expect(otras).toEqual([]);
  expect(carta?.asunto).toBe('Tienes códigos de recuperación nuevos');
  for (const codigo of codigos) expect(carta?.texto).not.toContain(codigo);
});
