import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ContrasenasFiltradasService } from '../../src/infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { crearTotp } from '../../src/modulos/acceso/reglas/totp.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import type { Navegador } from '../apoyo/navegador.js';
import { crearEnlace } from '../fabricas/enlace.js';
import { codigoDe, CONTRASENA } from '../fabricas/usuaria.js';

const NUEVA = 'siete barcos de papel';
const MEDIO_MINUTO = 30_000;

const api = prepararApiConBase();

beforeEach(() => {
  vi.spyOn(
    api.aplicacion.get(ContrasenasFiltradasService, { strict: false }),
    'estaFiltrada',
  ).mockResolvedValue(false);
});

afterEach(() => vi.restoreAllMocks());

const generar = (secreto: string) =>
  crearTotp(secreto).generate({ timestamp: api.ahora.getTime() });

async function cambiarDeMovil(navegador: Navegador) {
  const { secreto } = (await navegador.enviar('/segundo-factor')).body;
  return navegador.enviar('/segundo-factor/confirmar', { codigo: generar(secreto) });
}

async function restablecer() {
  const secreto = await crearEnlace(api.aplicacion, api.usuaria.id, 'recuperar_contrasena');
  api.pasar(MEDIO_MINUTO);
  const codigo = codigoDe(api.usuaria, api.ahora);
  return api.navegador().enviar('/contrasena/restablecer', { secreto, codigo, contrasena: NUEVA });
}

async function rehacerElAlta() {
  const navegador = api.navegador();
  const secreto = await crearEnlace(api.aplicacion, api.usuaria.id, 'alta');
  await navegador.enviar('/alta/abrir', { secreto });
  const { body } = await navegador.enviar('/alta/contrasena', { contrasena: NUEVA });
  return navegador.enviar('/alta/terminar', { codigo: generar(body.secreto) });
}

it.each([
  {
    suceso: 'cambiar la contraseña',
    hacer: (navegador: Navegador) => navegador.cambiar('/contrasena', { contrasena: NUEVA }),
    asunto: 'La contraseña de tu oficina ha cambiado',
    accion: 'cambiar_contrasena',
  },
  {
    suceso: 'cambiar de móvil',
    hacer: cambiarDeMovil,
    asunto: 'El segundo factor de tu oficina ha cambiado',
    accion: 'cambiar_segundo_factor',
  },
  {
    suceso: 'crear códigos',
    hacer: (navegador: Navegador) => navegador.enviar('/codigos-recuperacion'),
    asunto: 'Tienes códigos de recuperación nuevos',
    accion: 'crear_codigos_recuperacion',
  },
  {
    suceso: 'restablecer la contraseña',
    hacer: restablecer,
    asunto: 'La contraseña de tu oficina ha cambiado',
    accion: 'cambiar_contrasena',
  },
  {
    suceso: 'rehacer el alta',
    hacer: rehacerElAlta,
    asunto: 'Tu cuenta de la oficina está lista',
    accion: 'alta',
  },
])('$suceso manda un solo correo y deja una sola fila', async ({ hacer, asunto, accion }) => {
  const navegador = await api.entrarDelTodo();
  await api.leerCartas();
  api.buzon.cartas.length = 0;
  await api.base.query('DELETE FROM auditoria');

  expect((await hacer(navegador)).ok).toBe(true);

  expect(await api.leerCartas()).toMatchObject([{ para: api.usuaria.correo, asunto }]);
  const { rows } = await api.base.query('SELECT usuaria_id, accion, resultado FROM auditoria');
  expect(rows).toEqual([{ usuaria_id: api.usuaria.id, accion, resultado: 'correcto' }]);
});

it('entrar con un código de recuperación deja su fila además de la de entrar', async () => {
  const [codigo] = (await (await api.entrarDelTodo()).enviar('/codigos-recuperacion')).body.codigos;
  await api.base.query('DELETE FROM auditoria');
  const navegador = api.navegador();
  await navegador.enviar('/entrar', { correo: api.usuaria.correo, contrasena: CONTRASENA });

  await navegador.enviar('/codigo', { codigo, confiar: false });

  const { rows } = await api.base.query('SELECT accion FROM auditoria ORDER BY accion::text');
  expect(rows).toEqual([{ accion: 'entrar' }, { accion: 'usar_codigo_recuperacion' }]);
});

it('dos sucesos a la vez dejan dos filas', async () => {
  const datos = { correo: api.usuaria.correo, contrasena: NUEVA };

  await Promise.all([api.enviar('/acceso/entrar', datos), api.enviar('/acceso/entrar', datos)]);

  expect(await api.contar('auditoria')).toBe(2);
});
