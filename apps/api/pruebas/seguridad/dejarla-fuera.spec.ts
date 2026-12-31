import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ContrasenasFiltradasService } from '../../src/infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import type { Navegador } from '../apoyo/navegador.js';
import { crearEnlace } from '../fabricas/enlace.js';
import { codigoDe, CONTRASENA, otroCodigo } from '../fabricas/usuaria.js';

const NUEVA = 'siete barcos de papel';
const MALA = 'cinco patos en bicicleta';
const OTRA_IP = '203.0.113.7';

const api = prepararApiConBase();

beforeEach(() => {
  vi.spyOn(
    api.aplicacion.get(ContrasenasFiltradasService, { strict: false }),
    'estaFiltrada',
  ).mockResolvedValue(false);
});

afterEach(() => vi.restoreAllMocks());

const datos = (contrasena: string) => ({ correo: api.usuaria.correo, contrasena });

async function agotarLosIntentosDesdeFuera(): Promise<void> {
  for (let i = 0; i < 5; i += 1) {
    await api.enviar('/acceso/entrar', datos(MALA), { ip: OTRA_IP });
  }
  expect((await api.enviar('/acceso/entrar', datos(CONTRASENA))).status).toBe(429);
}

const identificar = (navegador: Navegador, contrasena: string, codigo: string) =>
  navegador.enviar('/identificar-de-nuevo', { contrasena, codigo });

it('los fallos de un extraño no le impiden identificarse y cambiar la contraseña', async () => {
  const ella = await api.entrarDelTodo();
  api.pasar(5 * 60_000);
  await agotarLosIntentosDesdeFuera();

  const codigo = codigoDe(api.usuaria, api.ahora);
  expect((await identificar(ella, CONTRASENA, codigo)).status).toBe(204);
  expect((await ella.cambiar('/contrasena', { contrasena: NUEVA })).status).toBe(204);
});

it('ni restablecerla con su enlace, y después puede entrar', async () => {
  const secreto = await crearEnlace(api.aplicacion, api.usuaria.id, 'recuperar_contrasena');
  await agotarLosIntentosDesdeFuera();

  const codigo = codigoDe(api.usuaria, api.ahora);
  const nueva = { secreto, codigo, contrasena: NUEVA };
  expect((await api.navegador().enviar('/contrasena/restablecer', nueva)).status).toBe(204);
  expect((await api.enviar('/acceso/entrar', datos(NUEVA))).status).toBe(200);
});

it('abrir más sesiones no da más intentos para identificarse', async () => {
  const una = await api.entrarDelTodo({ confiar: true });
  const malo = otroCodigo(codigoDe(api.usuaria, api.ahora));
  for (let i = 0; i < 5; i += 1) await identificar(una, CONTRASENA, malo);
  await una.enviar('/entrar', datos(CONTRASENA));

  expect((await identificar(una, CONTRASENA, malo)).status).toBe(429);
});

it('pedir otro enlace no da más intentos para restablecer', async () => {
  const malo = otroCodigo(codigoDe(api.usuaria, api.ahora));
  const restablecer = async () => {
    const secreto = await crearEnlace(api.aplicacion, api.usuaria.id, 'recuperar_contrasena');
    const nueva = { secreto, codigo: malo, contrasena: NUEVA };
    return (await api.navegador().enviar('/contrasena/restablecer', nueva)).status;
  };
  for (let i = 0; i < 5; i += 1) expect(await restablecer()).toBe(401);

  expect(await restablecer()).toBe(429);
});
