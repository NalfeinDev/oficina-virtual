import { randomUUID } from 'node:crypto';

import { expect, it } from 'vitest';

import { prepararApiConBase } from '../apoyo/api-con-base.js';
import type { Navegador } from '../apoyo/navegador.js';
import { CONTRASENA } from '../fabricas/usuaria.js';

const DIA = 24 * 60 * 60_000;

const api = prepararApiConBase();

const listar = async (navegador: Navegador, que: string) =>
  (await navegador.leer(`/${que}`)).body.elementos;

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

  const sesiones = await listar(este, 'sesiones');

  expect(sesiones).toHaveLength(2);
  expect(sesiones[0]).toEqual({
    id: expect.any(String),
    dispositivo: 'Safari en iPhone',
    sitio: null,
    creadaEn: api.ahora.toISOString(),
    ultimoUsoEn: api.ahora.toISOString(),
    esLaActual: true,
    esDeEsteDispositivo: true,
    otrasDelDispositivo: 0,
  });
  expect(sesiones[1].esLaActual).toBe(false);
});

it('una sesión de 7 días sin usar ya no sale', async () => {
  await api.entrarDelTodo();
  api.pasar(7 * DIA);

  expect(await listar(await api.entrarDelTodo(), 'sesiones')).toHaveLength(1);
});

it('cierra otra, que cae en su siguiente petición, y repetirlo responde 404', async () => {
  const otra = await api.entrarDelTodo();
  const este = await api.entrarOtraVez();
  const [, { id }] = await listar(este, 'sesiones');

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

const buscarLaDe = async (quien: Navegador, desde: Navegador) => {
  const suya = (await listar(quien, 'sesiones')).find(
    ({ esLaActual }: { esLaActual: boolean }) => esLaActual,
  );
  return (await listar(desde, 'sesiones')).find(({ id }: { id: string }) => id === suya.id);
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
  expect(await listar(este, 'sesiones')).toHaveLength(1);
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

    expect(await listar(este, 'dispositivos')).toHaveLength(confiar ? 1 : 0);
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

it('la lista de dispositivos marca este y cuenta las otras sesiones de cada uno', async () => {
  const otra = await api.entrarDelTodo({ confiar: true });
  await abrirOtraEnElMismo(otra);
  const este = await api.entrarOtraVez({ confiar: true });

  expect(await listar(este, 'dispositivos')).toMatchObject([
    { esEste: true, otrasSesiones: 0 },
    { esEste: false, otrasSesiones: 2 },
  ]);
});

it('olvidar este dispositivo cierra sus otras sesiones y deja abierta la actual', async () => {
  const vieja = await api.entrarDelTodo({ confiar: true });
  const este = await abrirOtraEnElMismo(vieja);
  const [{ id, otrasSesiones }] = await listar(este, 'dispositivos');
  expect(otrasSesiones).toBe(1);

  await este.borrar(`/dispositivos/${id}`);

  expect((await vieja.leer('/sesion')).status).toBe(401);
  expect((await este.leer('/sesion')).status).toBe(200);
  expect(await volverAEntrar(este)).toEqual({ siguiente: 'codigo' });
});

it('puede cerrar la propia, y se quita la cookie', async () => {
  const este = await api.entrarDelTodo();
  const [{ id }] = await listar(este, 'sesiones');

  await este.borrar(`/sesiones/${id}`);

  expect(este.cookies['__Host-sesion']).toBe('');
});

it('cierra todas las demás, también si se pide dos veces a la vez', async () => {
  const otra = await api.entrarDelTodo();
  const este = await api.entrarOtraVez();

  const respuestas = await Promise.all([este.borrar('/sesiones'), este.borrar('/sesiones')]);

  expect(respuestas.map(({ status }) => status)).toEqual([204, 204]);
  expect((await otra.leer('/sesion')).status).toBe(401);
  expect(await listar(este, 'sesiones')).toHaveLength(1);
});

it.each(['sesiones', 'dispositivos'])(
  'en %s, lo ajeno responde 404 igual que lo que no existe, y un id mal escrito 400',
  async (que) => {
    const otra = await entrarComoOtra();
    const [{ id }] = await listar(otra, que);
    const este = await api.entrarDelTodo();

    expect((await este.borrar(`/${que}/${id}`)).status).toBe(404);
    expect((await este.borrar(`/${que}/${randomUUID()}`)).status).toBe(404);
    expect((await este.borrar(`/${que}/1`)).status).toBe(400);
    expect(await listar(otra, que)).toHaveLength(1);
  },
);

it('olvidar un dispositivo hace que vuelva a pedir el código', async () => {
  const este = await api.entrarDelTodo({ confiar: true });
  const [{ id, nombre }] = await listar(este, 'dispositivos');
  expect(nombre).toBe('Safari en iPhone');

  expect((await este.borrar(`/dispositivos/${id}`)).status).toBe(204);

  expect(await listar(este, 'dispositivos')).toEqual([]);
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

it('cada cierre queda en la auditoría', async () => {
  const este = await api.entrarDelTodo({ confiar: true });
  const [{ id }] = await listar(este, 'dispositivos');
  await este.borrar(`/dispositivos/${id}`);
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

it.each(['sesiones', 'dispositivos'])(
  '%s: de 10 en 10, sin repetir ni perder ninguno aunque sean del mismo momento',
  async (que) => {
    const este = await api.entrarDelTodo({ confiar: true });
    await api.base.query(
      `INSERT INTO sesiones (id, usuaria_id, identificador_hash, dispositivo, creado_en, ultimo_uso_en, caduca_en)
       SELECT gen_random_uuid(), usuaria_id, encode(sha256(n::text::bytea), 'hex'), dispositivo, creado_en, ultimo_uso_en, caduca_en
       FROM sesiones, generate_series(1, 10) AS n`,
    );
    await api.base.query(
      `INSERT INTO dispositivos_confianza (id, usuaria_id, identificador_hash, nombre, creado_en, caduca_en)
       SELECT gen_random_uuid(), usuaria_id, encode(sha256(n::text::bytea), 'hex'), nombre, creado_en, caduca_en
       FROM dispositivos_confianza, generate_series(1, 10) AS n`,
    );

    const paginas = [];
    for (const pagina of [1, 2, 3]) {
      paginas.push((await este.leer(`/${que}?pagina=${pagina}`)).body);
    }

    expect(paginas.map(({ elementos }) => elementos.length)).toEqual([10, 1, 0]);
    expect(paginas[2]).toMatchObject({ pagina: 3, totalElementos: 11, totalPaginas: 2 });
    const ids = paginas.flatMap(({ elementos }) => elementos.map(({ id }: { id: string }) => id));
    expect(new Set(ids).size).toBe(11);
    expect((await este.leer(`/${que}?pagina=0`)).status).toBe(400);
  },
);
