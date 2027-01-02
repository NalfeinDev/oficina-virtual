import { randomUUID } from 'node:crypto';

import type { Acceso } from '@oficina/contratos/acceso/accesos-abiertos';
import { expect, it, vi } from 'vitest';

import { SesionesRepository } from '../../src/modulos/acceso/sesiones.repository.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import type { Navegador } from '../apoyo/navegador.js';
import { CONTRASENA } from '../fabricas/usuaria.js';

const DIA = 24 * 60 * 60_000;

const api = prepararApiConBase();

const listar = async (navegador: Navegador): Promise<Acceso[]> =>
  (await navegador.leer('/accesos')).body.elementos;
const listarDeConfianza = async (navegador: Navegador) =>
  (await listar(navegador)).flatMap(({ confianza }) => confianza ?? []);

async function entrarComoOtra(): Promise<Navegador> {
  const propia = api.usuaria;
  api.usuaria = await api.crearOtraUsuaria();
  const navegador = await api.entrarDelTodo({ confiar: true });
  api.usuaria = propia;
  return navegador;
}

it('la lista enseña solo las suyas y marca la actual', async () => {
  await entrarComoOtra();
  await api.entrarDelTodo();
  const este = await api.entrarOtraVez();

  const accesos = await listar(este);

  expect(accesos).toHaveLength(2);
  expect(accesos[0]).toEqual({
    id: expect.any(String),
    dispositivo: 'Safari en iPhone',
    sesion: {
      creadaEn: api.ahora.toISOString(),
      ultimoUsoEn: api.ahora.toISOString(),
      sitio: null,
    },
    confianza: null,
    esElActual: true,
    esDeEsteDispositivo: true,
    otrasDelDispositivo: 0,
  });
  expect(accesos[1]?.esElActual).toBe(false);
});

it('una sesión de 7 días sin usar ya no sale', async () => {
  await api.entrarDelTodo();
  api.pasar(7 * DIA);

  expect(await listar(await api.entrarDelTodo())).toHaveLength(1);
});

it('cierra otra, que cae en su siguiente petición, y repetirlo responde 404', async () => {
  const otra = await api.entrarDelTodo();
  const este = await api.entrarOtraVez();
  const id = (await listar(este))[1]?.id;

  expect((await este.borrar(`/sesiones/${id}`)).status).toBe(204);

  const { status, body } = await otra.leer('/sesion');
  expect([status, body.codigo]).toEqual([401, 'SESION_CERRADA']);
  expect((await este.leer('/sesion')).status).toBe(200);
  expect((await este.borrar(`/sesiones/${id}`)).body.codigo).toBe('NO_ENCONTRADO');
});

async function abrirOtraEnElMismo(navegador: Navegador): Promise<Navegador> {
  const copia = api.navegador();
  const { '__Host-sesion': _, ...resto } = navegador.cookies;
  copia.cookies = resto;
  const datos = { correo: api.usuaria.correo, contrasena: CONTRASENA };
  expect((await copia.enviar('/entrar', datos)).body).toEqual({ siguiente: 'oficina' });
  return copia;
}

const buscarLaDe = async (quien: Navegador, desde: Navegador): Promise<Acceso> => {
  const [suya] = await listar(quien);
  const acceso = (await listar(desde)).find(({ id }) => id === suya?.id);
  if (!acceso) throw new Error('No sale en la lista.');
  return acceso;
};

const volverAEntrar = async (navegador: Navegador) =>
  (await navegador.enviar('/entrar', { correo: api.usuaria.correo, contrasena: CONTRASENA })).body;

it('cerrar otra olvida su dispositivo y cierra las que quedaban en él', async () => {
  const otra = await api.entrarDelTodo({ confiar: true });
  const suVecina = await abrirOtraEnElMismo(otra);
  const este = await api.entrarOtraVez({ confiar: true });
  const cerrada = await buscarLaDe(otra, este);
  expect(cerrada).toMatchObject({ esDeEsteDispositivo: false, otrasDelDispositivo: 1 });

  expect((await este.borrar(`/sesiones/${cerrada.id}`)).status).toBe(204);

  expect((await suVecina.leer('/sesion')).status).toBe(401);
  expect(await volverAEntrar(otra)).toEqual({ siguiente: 'codigo' });
  expect(await listar(este)).toHaveLength(1);
  expect(await volverAEntrar(este)).toEqual({ siguiente: 'oficina' });
});

it('cerrar otra del mismo dispositivo no lo olvida', async () => {
  const vieja = await api.entrarDelTodo({ confiar: true });
  const este = await abrirOtraEnElMismo(vieja);
  const cerrada = await buscarLaDe(vieja, este);
  expect(cerrada).toMatchObject({ esDeEsteDispositivo: true, otrasDelDispositivo: 1 });

  await este.borrar(`/sesiones/${cerrada.id}`);

  expect((await vieja.leer('/sesion')).status).toBe(401);
  expect(await volverAEntrar(este)).toEqual({ siguiente: 'oficina' });
});

it('dos sesiones sin dispositivo de confianza no se toman por el mismo', async () => {
  const otra = await api.entrarDelTodo();
  const este = await api.entrarOtraVez();

  expect(await buscarLaDe(otra, este)).toMatchObject({
    esDeEsteDispositivo: false,
    otrasDelDispositivo: 0,
  });
});

it.each([true, false])(
  'cerrar todas las demás olvida los otros dispositivos, y el suyo no (de confianza: %s)',
  async (confiar) => {
    const otra = await api.entrarDelTodo({ confiar: true });
    const este = await api.entrarOtraVez({ confiar });

    await este.borrar('/sesiones');

    expect(await listarDeConfianza(este)).toHaveLength(confiar ? 1 : 0);
    expect(await volverAEntrar(otra)).toEqual({ siguiente: 'codigo' });
    expect(await volverAEntrar(este)).toEqual({ siguiente: confiar ? 'oficina' : 'codigo' });
  },
);

it('si dos se cierran a la vez una a otra, solo una lo consigue', async () => {
  const una = await api.entrarDelTodo({ confiar: true });
  const otra = await api.entrarOtraVez({ confiar: true });
  const [laUna, laOtra] = [await buscarLaDe(una, otra), await buscarLaDe(otra, una)];

  const respuestas = await Promise.all([
    una.borrar(`/sesiones/${laOtra.id}`),
    otra.borrar(`/sesiones/${laUna.id}`),
  ]);

  expect(respuestas.map(({ status }) => status).toSorted((a, b) => a - b)).toEqual([204, 401]);
  expect(await api.contar('sesiones')).toBe(1);
  expect(await api.contar('dispositivos_confianza')).toBe(1);
});

it('salir no olvida el dispositivo', async () => {
  const este = await api.entrarDelTodo({ confiar: true });

  await este.enviar('/salir');

  expect(await volverAEntrar(este)).toEqual({ siguiente: 'oficina' });
});

it('un dispositivo de confianza sale una vez, con su sesión o sin abrir', async () => {
  const cerrado = await api.entrarDelTodo({ confiar: true });
  await cerrado.enviar('/salir');
  const otra = await api.entrarOtraVez({ confiar: true });
  const sinConfianza = await api.entrarOtraVez();
  const este = await api.entrarOtraVez({ confiar: true });
  const caducaEn = new Date(api.ahora.getTime() + 30 * DIA).toISOString();
  const confianza = { id: expect.any(String), caducaEn: expect.any(String) };

  const accesos = await listar(este);

  expect(accesos).toHaveLength(4);
  expect(accesos[0]).toMatchObject({
    esElActual: true,
    confianza: { ...confianza, caducaEn },
  });
  expect(await buscarLaDe(otra, este)).toMatchObject({ confianza, esDeEsteDispositivo: false });
  expect(await buscarLaDe(sinConfianza, este)).toMatchObject({ confianza: null });
  expect(accesos[3]).toEqual({
    id: accesos[3]?.confianza?.id,
    dispositivo: 'Safari en iPhone',
    sesion: null,
    confianza,
    esElActual: false,
    esDeEsteDispositivo: false,
    otrasDelDispositivo: 0,
  });
});

it('al acabar la confianza deja de decirse, y el que estaba sin abrir desaparece', async () => {
  const cerrado = await api.entrarDelTodo({ confiar: true });
  await cerrado.enviar('/salir');
  const este = await api.entrarOtraVez({ confiar: true });
  await api.base.query(
    "UPDATE dispositivos_confianza SET creado_en = $1::timestamptz - interval '30 days', caduca_en = $1",
    [api.ahora],
  );

  expect(await listar(este)).toMatchObject([{ esElActual: true, confianza: null }]);
});

it('cada acceso se puede leer solo, igual que en la lista', async () => {
  const cerrado = await api.entrarDelTodo({ confiar: true });
  await cerrado.enviar('/salir');
  await api.entrarOtraVez({ confiar: true });
  const este = await api.entrarOtraVez();

  const accesos = await listar(este);

  expect(accesos).toHaveLength(3);
  for (const acceso of accesos) {
    expect((await este.leer(`/accesos/${acceso.id}`)).body).toEqual(acceso);
  }
});

it('leer uno ajeno responde 404 igual que uno que no existe, y un id mal escrito 400', async () => {
  const otra = await entrarComoOtra();
  const [suyo] = await listar(otra);
  const este = await api.entrarDelTodo({ confiar: true });
  const [propio] = await listar(este);

  const ajenos = [suyo?.id, suyo?.confianza?.id, randomUUID(), propio?.confianza?.id];
  for (const id of ajenos) {
    const { status, body } = await este.leer(`/accesos/${id}`);
    expect([status, body.codigo]).toEqual([404, 'NO_ENCONTRADO']);
  }
  expect((await este.leer('/accesos/1')).status).toBe(400);
});

it('sin sesión no se lee ni la lista ni uno solo', async () => {
  const fuera = api.navegador();

  expect((await fuera.leer('/accesos')).status).toBe(401);
  expect((await fuera.leer(`/accesos/${randomUUID()}`)).status).toBe(401);
});

it('olvidar este dispositivo cierra sus otras sesiones y deja abierta la actual', async () => {
  const vieja = await api.entrarDelTodo({ confiar: true });
  const este = await abrirOtraEnElMismo(vieja);
  const [actual] = await listar(este);
  expect(actual?.otrasDelDispositivo).toBe(1);

  await este.borrar(`/dispositivos/${actual?.confianza?.id}`);

  expect((await vieja.leer('/sesion')).status).toBe(401);
  expect((await este.leer('/sesion')).status).toBe(200);
  expect(await volverAEntrar(este)).toEqual({ siguiente: 'codigo' });
});

it('puede cerrar la propia, y se quita la cookie', async () => {
  const este = await api.entrarDelTodo();
  const [actual] = await listar(este);

  await este.borrar(`/sesiones/${actual?.id}`);

  expect(este.cookies['__Host-sesion']).toBe('');
});

it('cierra todas las demás, también si se pide dos veces a la vez', async () => {
  const otra = await api.entrarDelTodo();
  const este = await api.entrarOtraVez();

  const respuestas = await Promise.all([este.borrar('/sesiones'), este.borrar('/sesiones')]);

  expect(respuestas.map(({ status }) => status)).toEqual([204, 204]);
  expect((await otra.leer('/sesion')).status).toBe(401);
  expect(await listar(este)).toHaveLength(1);
});

it.each([
  ['sesiones', async (quien: Navegador) => (await listar(quien))[0]?.id],
  ['dispositivos', async (quien: Navegador) => (await listarDeConfianza(quien))[0]?.id],
] as const)(
  'en %s, lo ajeno responde 404 igual que lo que no existe, y un id mal escrito 400',
  async (que, buscarId) => {
    const otra = await entrarComoOtra();
    const id = await buscarId(otra);
    const este = await api.entrarDelTodo();

    expect((await este.borrar(`/${que}/${id}`)).status).toBe(404);
    expect((await este.borrar(`/${que}/${randomUUID()}`)).status).toBe(404);
    expect((await este.borrar(`/${que}/1`)).status).toBe(400);
    expect(await buscarId(otra)).toBe(id);
  },
);

it('olvidar un dispositivo hace que vuelva a pedir el código', async () => {
  const este = await api.entrarDelTodo({ confiar: true });
  const [confianza] = await listarDeConfianza(este);

  expect((await este.borrar(`/dispositivos/${confianza?.id}`)).status).toBe(204);

  expect(await listarDeConfianza(este)).toEqual([]);
  const datos = { correo: api.usuaria.correo, contrasena: 'cuatro patos en bicicleta' };
  expect((await este.enviar('/entrar', datos)).body).toEqual({ siguiente: 'codigo' });
});

it('salir cierra la sesión en el servidor, y salir otra vez no rompe nada', async () => {
  const este = await api.entrarDelTodo();
  const copia = api.navegador();
  copia.cookies = { ...este.cookies };

  const respuestas = await Promise.all([este.enviar('/salir'), copia.enviar('/salir')]);

  expect(respuestas.every(({ status }) => [204, 401].includes(status))).toBe(true);
  expect(este.cookies['__Host-sesion']).toBe('');
  copia.cookies['__Host-sesion'] = 'la-de-antes';
  expect((await copia.enviar('/salir')).body.codigo).toBe('SESION_CERRADA');
  expect(await api.contar('sesiones')).toBe(0);
});

it.each([
  ['cerrada desde otro sitio', () => api.base.query('DELETE FROM sesiones'), 'SESION_CERRADA'],
  ['caducada', async () => api.pasar(8 * DIA), 'SIN_SESION'],
])(
  'salir con la sesión %s quita la cookie, y las demás peticiones no',
  async (_, acabar, codigo) => {
    const este = await api.entrarDelTodo();
    const identificador = este.cookies['__Host-sesion'];
    await acabar();

    expect((await este.leer('/sesion')).body.codigo).toBe(codigo);
    expect(este.cookies['__Host-sesion']).toBe(identificador);
    expect((await este.enviar('/salir')).body.codigo).toBe(codigo);
    expect(este.cookies['__Host-sesion']).toBe('');
  },
);

it('si la base falla al salir, la cookie sigue para poder repetirlo', async () => {
  const este = await api.entrarDelTodo();
  const identificador = este.cookies['__Host-sesion'];
  const sesiones = api.aplicacion.get(SesionesRepository, { strict: false });
  vi.spyOn(sesiones, 'buscarPorHash').mockRejectedValueOnce(new Error('Sin conexión'));

  expect((await este.enviar('/salir')).status).toBe(500);
  expect(este.cookies['__Host-sesion']).toBe(identificador);
});

it('cada cierre queda en la auditoría', async () => {
  const este = await api.entrarDelTodo({ confiar: true });
  const [confianza] = await listarDeConfianza(este);
  await este.borrar(`/dispositivos/${confianza?.id}`);
  await este.borrar('/sesiones');
  await este.enviar('/salir');

  const { rows } = await api.base.query<{ accion: string }>(
    'SELECT accion FROM auditoria ORDER BY creado_en, id',
  );
  expect(rows.slice(-3).map(({ accion }) => accion)).toEqual([
    'olvidar_dispositivo',
    'cerrar_sesion',
    'salir',
  ]);
});

it('de 10 en 10, la actual la primera y los sin abrir al final, sin repetir ni perder ninguno aunque sean del mismo momento', async () => {
  const este = await api.entrarDelTodo({ confiar: true });
  await api.base.query(
    `INSERT INTO sesiones (id, usuaria_id, identificador_hash, dispositivo, creado_en, ultimo_uso_en, caduca_en)
     SELECT gen_random_uuid(), usuaria_id, encode(sha256(n::text::bytea), 'hex'), dispositivo, creado_en, ultimo_uso_en, caduca_en
     FROM sesiones, generate_series(1, 12) AS n`,
  );
  await api.base.query(
    `INSERT INTO dispositivos_confianza (id, usuaria_id, identificador_hash, nombre, creado_en, caduca_en)
     SELECT gen_random_uuid(), usuaria_id, encode(sha256(n::text::bytea), 'hex'), nombre, creado_en, caduca_en
     FROM dispositivos_confianza, generate_series(1, 9) AS n`,
  );

  const paginas = [];
  for (const pagina of [1, 2, 3, 4]) {
    paginas.push((await este.leer(`/accesos?pagina=${pagina}`)).body);
  }

  expect(paginas.map(({ elementos }) => elementos.length)).toEqual([10, 10, 2, 0]);
  expect(paginas[3]).toMatchObject({ pagina: 4, totalElementos: 22, totalPaginas: 3 });
  const accesos: Acceso[] = paginas.flatMap(({ elementos }) => elementos);
  expect(new Set(accesos.map(({ id }) => id)).size).toBe(22);
  expect(accesos.findIndex(({ esElActual }) => esElActual)).toBe(0);
  expect(accesos.findIndex(({ sesion }) => sesion === null)).toBe(13);
  expect(accesos.findLastIndex(({ sesion }) => sesion !== null)).toBe(12);
  expect((await este.leer('/accesos?pagina=0')).status).toBe(400);
});
