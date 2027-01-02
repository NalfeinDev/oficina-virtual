import { randomUUID } from 'node:crypto';

import type { TareaGuardada } from '@oficina/contratos/tareas/tarea';
import { expect, it } from 'vitest';

import { prepararApiConBase } from '../apoyo/api-con-base.js';
import {
  entrarComoOtra,
  HOY,
  inventarSerie,
  inventarTarea,
  inventarUnDia,
  leerTareas,
  mandarCambios,
} from '../fabricas/tarea.js';

const SECRETO = 'pastillas de la mañana';

const api = prepararApiConBase();

it('cada una ve solo lo suyo', async () => {
  const otra = await entrarComoOtra(api);
  const ella = await api.entrarDelTodo();
  await mandarCambios(otra, { guardar: [inventarTarea({ texto: 'de la otra' })] });
  await otra.cambiarEn('/tareas/aprendido', { palabras: { yoga: 'salud' } });

  expect((await leerTareas(ella)).tareas).toEqual([]);
  expect((await ella.leerDe('/tareas/aprendido')).body).toEqual({ palabras: {} });
  await ella.borrarDe('/tareas/aprendido');
  expect((await otra.leerDe('/tareas/aprendido')).body).toEqual({ palabras: { yoga: 'salud' } });
});

it.each([
  ['cambiarla', (t: TareaGuardada) => ({ guardar: [{ ...t, version: 1, texto: 'robada' }] })],
  ['quitarla', ({ id }: TareaGuardada) => ({ quitar: [{ id, version: 1 }] })],
  ['cambiarle un día', (t: TareaGuardada) => ({ guardar: [inventarUnDia(t, '2026-12-08')] })],
  [
    'borrarle un día',
    ({ id }: TareaGuardada) => ({ quitar: [{ id: `${id}@${HOY}`, version: 0 }] }),
  ],
  [
    'soltarle un día',
    ({ id }: TareaGuardada) => ({ soltar: [{ id: `${id}@${HOY}`, version: 1 }] }),
  ],
] as const)('%s, si es ajena, responde igual que si no existiera', async (_, escribir) => {
  const otra = await entrarComoOtra(api);
  const ajena = inventarSerie();
  await mandarCambios(otra, { guardar: [ajena] });
  const ella = await api.entrarDelTodo();

  const conLaAjena = await mandarCambios(ella, escribir(ajena));
  const conNinguna = await mandarCambios(ella, escribir({ ...ajena, id: randomUUID() }));

  expect(conLaAjena.status).toBe(404);
  expect({ ...conLaAjena.body, peticionId: '' }).toEqual({ ...conNinguna.body, peticionId: '' });
  expect((await leerTareas(otra)).tareas).toEqual([{ ...ajena, version: 1 }]);
});

it('crear una con el id de otra cuenta no dice nada ni la toca', async () => {
  const otra = await entrarComoOtra(api);
  const ajena = inventarTarea();
  await mandarCambios(otra, { guardar: [ajena] });
  const ella = await api.entrarDelTodo();

  const { body } = await mandarCambios(ella, { guardar: [{ ...ajena, texto: 'mía' }] });

  expect(body).toEqual({ versiones: [{ id: ajena.id, version: 1 }], cambiadasEnOtroSitio: [] });
  expect((await leerTareas(otra)).tareas).toMatchObject([{ texto: ajena.texto }]);
});

it('si algo del lote falla, no se guarda nada', async () => {
  const ella = await api.entrarDelTodo();

  const { status } = await mandarCambios(ella, {
    guardar: [inventarTarea()],
    quitar: [{ id: randomUUID(), version: 1 }],
  });

  expect(status).toBe(404);
  expect(await api.contar('tareas')).toBe(0);
});

it('lo que escribe va cifrado en la base, en todos los departamentos', async () => {
  const ella = await api.entrarDelTodo();
  const guardar = (['salud', 'gastos', 'mascota', 'coordinacion'] as const).map((departamento) =>
    inventarTarea({ texto: SECRETO, descripcion: SECRETO, departamento }),
  );
  await mandarCambios(ella, { guardar });
  await ella.cambiarEn('/tareas/aprendido', { palabras: { pastillas: 'salud' } });

  const { rows } = await api.base.query<{ texto_cifrado: Buffer; descripcion_cifrada: Buffer }>(
    'SELECT texto_cifrado, descripcion_cifrada FROM tareas',
  );
  const { rows: palabras } = await api.base.query<{ palabras_cifradas: Buffer }>(
    'SELECT palabras_cifradas FROM palabras_aprendidas',
  );
  const datos = [
    ...rows.flatMap((fila) => [fila.texto_cifrado, fila.descripcion_cifrada]),
    ...palabras.map((fila) => fila.palabras_cifradas),
  ];

  expect(datos).toHaveLength(9);
  for (const dato of datos) expect(dato.toString('latin1')).not.toMatch(/pastillas|salud/);
  expect(new Set(datos.map((dato) => dato.toString('hex'))).size).toBe(9);
});

it('un texto copiado a otra fila no se puede leer, y el error no lo cuenta', async () => {
  const ella = await api.entrarDelTodo();
  const [una, otra] = [inventarTarea({ texto: SECRETO }), inventarTarea()];
  await mandarCambios(ella, { guardar: [una, otra] });
  await api.base.query(
    `UPDATE tareas SET texto_cifrado = (SELECT texto_cifrado FROM tareas WHERE clave = $1)
     WHERE clave = $2`,
    [una.id, otra.id],
  );

  const { status, body } = await ella.leerDe('/tareas?desde=2026-12-01&hasta=2026-12-31');

  expect([status, body.codigo]).toEqual([500, 'ERROR_INTERNO']);
  expect(JSON.stringify([body, api.lineas])).not.toContain('pastillas');
});

it('ni los registros ni los errores llevan lo que escribe', async () => {
  const ella = await api.entrarDelTodo();
  const tarea = inventarTarea({ texto: SECRETO, descripcion: SECRETO });
  await mandarCambios(ella, { guardar: [tarea] });
  const larga = await mandarCambios(ella, {
    guardar: [{ ...tarea, texto: SECRETO.repeat(20), departamento: 'salud' }],
  });
  const perdida = await mandarCambios(ella, {
    guardar: [inventarTarea({ ...tarea, id: randomUUID(), version: 4 })],
  });

  expect([larga.status, perdida.status]).toEqual([400, 404]);
  expect(JSON.stringify([larga.body, perdida.body, api.lineas])).not.toContain('pastillas');
});

const serie = inventarSerie();
const buena = inventarTarea({ dia: HOY, hora: '10:00' });
const vista = { id: randomUUID(), version: 0 };

it.each<[string, object]>([
  ['sin nada que cambiar', {}],
  ['con un campo de más', { otra: 1 }],
  ['el texto vacío', { guardar: [{ ...buena, texto: '  ' }] }],
  ['el texto de 201', { guardar: [{ ...buena, texto: 'a'.repeat(201) }] }],
  ['la descripción de 501', { guardar: [{ ...buena, descripcion: 'a'.repeat(501) }] }],
  ['con la cuenta de otra', { guardar: [{ ...buena, usuariaId: randomUUID() }] }],
  ['el 30 de febrero', { guardar: [{ ...buena, dia: '2027-02-30' }] }],
  ['el 29 de febrero de un año normal', { guardar: [{ ...buena, dia: '2027-02-29' }] }],
  ['un día demasiado lejos', { guardar: [{ ...buena, dia: '2101-01-01' }] }],
  ['las 24:00', { guardar: [{ ...buena, hora: '24:00' }] }],
  ['una hora con segundos', { guardar: [{ ...buena, hora: '10:00:00' }] }],
  ['que dure un día entero', { guardar: [{ ...buena, duracion: 1440 }] }],
  ['que dure sin empezar', { guardar: [{ ...buena, hora: undefined, duracion: 30 }] }],
  ['un departamento inventado', { guardar: [{ ...buena, departamento: 'jefatura' }] }],
  ['hecha a una hora, sin día', { guardar: [{ ...buena, hechaALas: '10:00' }] }],
  ['una serie sin día', { guardar: [{ ...serie, dia: undefined }] }],
  ['una serie ya hecha', { guardar: [{ ...serie, hechaEl: HOY }] }],
  ['un día suelto que se repite', { guardar: [{ ...serie, id: `${serie.id}@${HOY}` }] }],
  ['pauta sin repetirse', { guardar: [{ ...buena, pauta: { dias: [1] } }] }],
  [
    'días de la semana al mes',
    { guardar: [{ ...serie, repeticion: 'mes', pauta: { dias: [1] } }] },
  ],
  ['un octavo día', { guardar: [{ ...serie, pauta: { dias: [7] } }] }],
  ['un día repetido', { guardar: [{ ...serie, pauta: { dias: [1, 1] } }] }],
  ['un id que no es', { quitar: [{ id: "1' OR '1'='1", version: 0 }] }],
  ['un id con dos días', { quitar: [{ id: `${vista.id}@${HOY}@${HOY}`, version: 0 }] }],
  ['soltar una entera', { soltar: [vista] }],
  ['la misma dos veces', { quitar: [vista, vista] }],
  ['101 a la vez', { quitar: Array.from({ length: 101 }, () => ({ ...vista, id: randomUUID() })) }],
])('no acepta %s', async (_, cambios) => {
  const ella = await api.entrarDelTodo();

  const { status, body } = await mandarCambios(ella, cambios);

  expect([status, body.codigo]).toEqual([400, 'DATOS_NO_VALIDOS']);
  expect(await api.contar('tareas')).toBe(0);
});

it('acepta justo los máximos', async () => {
  const ella = await api.entrarDelTodo();
  const justa = { ...buena, texto: 'a'.repeat(200), descripcion: 'b'.repeat(500), duracion: 1439 };

  expect((await mandarCambios(ella, { guardar: [justa] })).status).toBe(200);
  expect((await ella.leerDe('/tareas?desde=2026-01-01&hasta=2027-02-05')).status).toBe(200);
});

it.each([
  ['sin decir cuándo', ''],
  ['al revés', '?desde=2026-12-31&hasta=2026-12-01'],
  ['más de 400 días', '?desde=2026-01-01&hasta=2027-02-06'],
  ['con una fecha que no existe', '?desde=2026-02-30&hasta=2026-03-01'],
  ['pidiendo lo de otra', `?desde=2026-12-01&hasta=2026-12-31&usuariaId=${randomUUID()}`],
])('no se puede pedir un tramo %s', async (_, consulta) => {
  const ella = await api.entrarDelTodo();

  expect((await ella.leerDe(`/tareas${consulta}`)).status).toBe(400);
});

it.each([
  ['con símbolos', { '__proto__ ': 'salud' }],
  ['a un departamento inventado', { yoga: 'jefatura' }],
  [
    'demasiadas a la vez',
    Object.fromEntries(Array.from({ length: 101 }, (_, n) => [`p${n}`, 'hogar'])),
  ],
])('no aprende palabras %s', async (_, palabras) => {
  const ella = await api.entrarDelTodo();

  expect((await ella.cambiarEn('/tareas/aprendido', { palabras })).status).toBe(400);
});

it('lo aprendido no crece sin fin', async () => {
  const ella = await api.entrarDelTodo();
  for (let tanda = 0; tanda < 11; tanda += 1) {
    const palabras = Object.fromEntries(
      Array.from({ length: 100 }, (_, n) => [`palabra${tanda}x${n}`, 'hogar']),
    );
    expect((await ella.cambiarEn('/tareas/aprendido', { palabras })).status).toBe(204);
  }

  const { palabras } = (await ella.leerDe('/tareas/aprendido')).body;

  expect(Object.keys(palabras)).toHaveLength(1000);
  expect(palabras).toHaveProperty('palabra10x99');
  expect(palabras).not.toHaveProperty('palabra0x0');
});

it.each([
  ['tareas', 5000, false],
  ['días cambiados', 30_000, true],
])('una cuenta no guarda %s sin fin', async (_, maximo, sonDias) => {
  const ella = await api.entrarDelTodo();
  const propia = inventarSerie({ repeticion: 'dia' });
  await mandarCambios(ella, { guardar: [propia] });
  const faltan = sonDias ? maximo : maximo - 1;
  await api.base.query(
    `INSERT INTO tareas (usuaria_id, clave, serie_id, dia_de_la_serie, texto_cifrado, descripcion_cifrada, departamento, apuntada_el)
     SELECT $1, CASE WHEN $3 THEN s.clave || '@' || (date '1900-01-01' + n)::text ELSE gen_random_uuid()::text END,
       CASE WHEN $3 THEN s.id END, CASE WHEN $3 THEN date '1900-01-01' + n END, '\\x00', '\\x00', 'hogar', $4
     FROM generate_series(1, $2::int) AS n, tareas s WHERE s.usuaria_id = $1`,
    [api.usuaria.id, faltan, sonDias, HOY],
  );
  await api.base.query('ANALYZE tareas');
  const nueva = sonDias ? inventarUnDia(propia, '2026-12-02') : inventarTarea();

  const intentos: Parameters<typeof mandarCambios>[1][] = [{ guardar: [nueva] }];
  if (sonDias) {
    intentos.push(
      { guardar: [{ ...nueva, version: 1 }] },
      { quitar: [{ id: nueva.id, version: 1 }] },
    );
  }
  for (const intento of intentos) {
    const { status, body } = await mandarCambios(ella, intento);
    expect([status, body.codigo]).toEqual([409, 'DEMASIADAS_TAREAS']);
  }
  const cambiada = { ...propia, version: 1, texto: 'Se puede cambiar' };
  expect((await mandarCambios(ella, { guardar: [cambiada] })).status).toBe(200);
});

it('sin sesión o desde otra web no se toca nada', async () => {
  const cambios = { guardar: [inventarTarea()], quitar: [], soltar: [] };
  const ella = await api.entrarDelTodo();
  const cookies = Object.entries(ella.cookies).map(([nombre, valor]) => `${nombre}=${valor}`);

  const sinSesion = await api.enviar('/tareas/cambios', cambios);
  const deOtraWeb = await api.enviar('/tareas/cambios', cambios, {
    cookies,
    origen: 'https://malo.test',
  });

  expect([sinSesion.status, deOtraWeb.status]).toEqual([401, 403]);
  expect(await api.contar('tareas')).toBe(0);
});

it.each([
  ['una serie hecha', `hecha_el = '2026-12-01'`],
  ['una serie sin día', 'dia = NULL'],
  ['un texto perdido', 'texto_cifrado = NULL'],
  ['un fin sin inicio', `hora_inicio = NULL, hora_fin = '10:00'`],
  ['un día que no es de la semana', `dias_de_la_semana = '{7}'`],
  ['una clave cualquiera', `clave = 'otra'`],
  ['un día sin serie', `dia_de_la_serie = '2026-12-01'`],
])('la base tampoco admite %s', async (_, cambio) => {
  const ella = await api.entrarDelTodo();
  await mandarCambios(ella, { guardar: [inventarSerie()] });

  await expect(api.base.query(`UPDATE tareas SET ${cambio}`)).rejects.toMatchObject({
    code: '23514',
  });
});
