import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ContrasenasFiltradasService } from '../../src/infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { AuditoriaRepository } from '../../src/modulos/acceso/auditoria.repository.js';
import { ConocidosRepository } from '../../src/modulos/acceso/conocidos.repository.js';
import { crearTotp } from '../../src/modulos/acceso/reglas/totp.js';
import { UsuariasRepository } from '../../src/modulos/acceso/usuarias.repository.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import { crearEnlace } from '../fabricas/enlace.js';
import { codigoDe, CONTRASENA } from '../fabricas/usuaria.js';

const NUEVA = 'siete barcos de papel';
const DETALLE = 'detalle interno de la base';

const api = prepararApiConBase();

beforeEach(() => {
  vi.spyOn(
    api.aplicacion.get(ContrasenasFiltradasService, { strict: false }),
    'estaFiltrada',
  ).mockResolvedValue(false);
});

afterEach(() => vi.restoreAllMocks());

const datos = () => ({ correo: api.usuaria.correo, contrasena: CONTRASENA });

function fallarAlAuditar(): void {
  vi.spyOn(
    api.aplicacion.get(AuditoriaRepository, { strict: false }),
    'anotar',
  ).mockRejectedValueOnce(new Error(DETALLE));
}

it('al entrar, responde 500 sin detalles y no cuenta como intento fallido', async () => {
  vi.spyOn(
    api.aplicacion.get(UsuariasRepository, { strict: false }),
    'bloquear',
  ).mockRejectedValueOnce(new Error(DETALLE));

  const { status, body, text } = await api.enviar('/acceso/entrar', datos());

  expect({ status, codigo: body.codigo }).toEqual({ status: 500, codigo: 'ERROR_INTERNO' });
  expect(text).not.toContain(DETALLE);
  expect(JSON.stringify(api.lineas)).not.toContain(DETALLE);
  const { rows } = await api.base.query('SELECT DISTINCT fallos FROM intentos_acceso');
  expect(rows).toEqual([{ fallos: 0 }]);
  expect(await api.contar('accesos_pendientes')).toBe(0);
});

it('al terminar el alta, no queda nada a medias y el enlace sigue valiendo', async () => {
  const antes = await api.entrarDelTodo({ confiar: true });
  const secreto = await crearEnlace(api.aplicacion, api.usuaria.id);
  const navegador = api.navegador();
  await navegador.enviar('/alta/abrir', { secreto });
  const { body } = await navegador.enviar('/alta/contrasena', { contrasena: NUEVA });
  const codigo = crearTotp(body.secreto).generate({ timestamp: api.ahora.getTime() });
  fallarAlAuditar();

  expect((await navegador.enviar('/alta/terminar', { codigo })).status).toBe(500);

  expect((await antes.leer('/sesion')).status).toBe(200);
  expect((await antes.enviar('/entrar', datos())).body).toEqual({ siguiente: 'oficina' });
  expect(await api.contar('codigos_recuperacion')).toBe(0);
  expect((await navegador.enviar('/alta/terminar', { codigo })).status).toBe(200);
});

it('al identificarse, lo sensible sigue cerrado y el código no se gasta', async () => {
  const navegador = await api.entrarDelTodo({ confiar: true });
  await navegador.enviar('/entrar', datos());
  api.pasar(30_000);
  const identificacion = { contrasena: CONTRASENA, codigo: codigoDe(api.usuaria, api.ahora) };
  fallarAlAuditar();

  expect((await navegador.enviar('/identificar-de-nuevo', identificacion)).status).toBe(500);

  expect((await navegador.cambiar('/contrasena', { contrasena: NUEVA })).body.codigo).toBe(
    'HAY_QUE_IDENTIFICARSE',
  );
  expect((await navegador.enviar('/identificar-de-nuevo', identificacion)).status).toBe(204);
});

it('al cerrar sesiones u olvidar un dispositivo, siguen como estaban', async () => {
  const otro = await api.entrarDelTodo({ confiar: true });
  const este = await api.entrarOtraVez();
  const [, sesion] = (await este.leer('/sesiones')).body.elementos;
  const [dispositivo] = (await este.leer('/dispositivos')).body.elementos;

  for (const cerrar of [
    () => este.borrar(`/sesiones/${sesion.id}`),
    () => este.borrar('/sesiones'),
    () => este.borrar(`/dispositivos/${dispositivo.id}`),
    () => este.enviar('/salir'),
  ]) {
    fallarAlAuditar();
    expect((await cerrar()).status).toBe(500);
  }

  expect((await otro.leer('/sesion')).status).toBe(200);
  expect((await este.leer('/sesion')).status).toBe(200);
  expect(await api.contar('dispositivos_confianza')).toBe(1);
});

it('si falla a mitad, ni la sesión se cierra, ni el dispositivo ni el navegador se olvidan', async () => {
  const otro = await api.entrarDelTodo({ confiar: true });
  const este = await api.entrarOtraVez({ confiar: true });
  const [, sesion] = (await este.leer('/sesiones')).body.elementos;
  const [, dispositivo] = (await este.leer('/dispositivos')).body.elementos;
  const conocidos = api.aplicacion.get(ConocidosRepository, { strict: false });

  for (const ruta of [`/sesiones/${sesion.id}`, '/sesiones', `/dispositivos/${dispositivo.id}`]) {
    vi.spyOn(conocidos, 'borrarLosQueSobran').mockRejectedValueOnce(new Error('Sin conexión'));
    expect((await este.borrar(ruta)).status).toBe(500);
  }

  expect((await otro.leer('/sesion')).status).toBe(200);
  expect((await otro.enviar('/entrar', datos())).body).toEqual({ siguiente: 'oficina' });
  expect(await api.contar('dispositivos_confianza')).toBe(2);
  expect(await api.contar('dispositivos_conocidos')).toBe(2);
});
