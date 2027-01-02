import { expect, it } from 'vitest';

import { TareasService } from '../../src/modulos/tareas/tareas.service.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import {
  HOY,
  inventarSerie,
  inventarTarea,
  inventarUnDia,
  leerTareas,
  mandarCambios,
  verVersion,
} from '../fabricas/tarea.js';

const BYTES_DE_UN_TEXTO_VACIO = 29;
const DIA = 24 * 60 * 60_000;

const api = prepararApiConBase();

it('una cuenta nueva no tiene nada', async () => {
  const ella = await api.entrarDelTodo();

  expect(await leerTareas(ella)).toEqual({ tareas: [], diasBorrados: [] });
});

it('lo que se guarda vuelve igual, con todos sus datos', async () => {
  const ella = await api.entrarDelTodo();
  const completa = inventarTarea({
    texto: 'Dentista 🦷',
    descripcion: 'Llevar la radiografía.\nhttps://ejemplo.test',
    departamento: 'salud',
    dia: HOY,
    hora: '23:30',
    duracion: 90,
    hechaEl: HOY,
    hechaALas: '23:59',
    estabaPara: '2026-11-30',
  });
  const suelta = inventarTarea();
  const serie = inventarSerie({
    repeticion: 'semana',
    pauta: { dias: [1, 3], hasta: '2027-01-31' },
  });

  const { body, status } = await mandarCambios(ella, { guardar: [completa, suelta, serie] });

  expect(status).toBe(200);
  expect(body).toEqual({
    versiones: [completa, suelta, serie].map(({ id }) => ({ id, version: 1 })),
    cambiadasEnOtroSitio: [],
  });
  expect((await leerTareas(ella)).tareas).toEqual(
    [completa, suelta, serie].map((tarea) => ({ ...tarea, version: 1 })),
  );
});

it.each([
  ['la noche en que se adelanta la hora', '2027-03-28', '02:30'],
  ['la noche en que se atrasa', '2027-10-31', '02:30'],
  ['a medianoche', '2027-01-01', '00:00'],
])('el día y la hora son los de su reloj: %s', async (_, dia, hora) => {
  const ella = await api.entrarDelTodo();
  await mandarCambios(ella, { guardar: [inventarTarea({ dia, hora, duracion: 60 })] });

  const { rows } = await api.base.query(
    `SELECT dia::text, hora_inicio::text AS hora, hora_fin - hora_inicio = interval '1 hour' AS dura
     FROM tareas WHERE usuaria_id = $1`,
    [api.usuaria.id],
  );

  expect(rows).toEqual([{ dia, hora: `${hora}:00`, dura: true }]);
  expect((await leerTareas(ella)).tareas).toMatchObject([{ dia, hora, duracion: 60 }]);
});

it('lo que cambia un día se guarda aparte, y la serie sigue siendo una sola fila', async () => {
  const ella = await api.entrarDelTodo();
  const serie = inventarSerie();
  const hecha = inventarUnDia(serie, '2026-12-08', { hechaEl: '2026-12-08', hechaALas: '10:00' });
  const movida = inventarUnDia(serie, '2026-12-15', { dia: '2026-12-16', texto: 'Otra cosa' });
  const borrado = { id: `${serie.id}@2026-12-22`, version: 0 };
  await mandarCambios(ella, { guardar: [hecha, serie, movida], quitar: [borrado] });

  const { tareas, diasBorrados } = await leerTareas(ella);

  expect(tareas).toEqual(
    expect.arrayContaining([serie, hecha, movida].map((una) => ({ ...una, version: 1 }))),
  );
  expect(tareas).toHaveLength(3);
  expect(diasBorrados).toEqual([{ ...borrado, version: 1 }]);
  expect(await api.contar('tareas')).toBe(4);
});

it('un día borrado no guarda lo que decía, y deshacerlo lo devuelve a la serie', async () => {
  const ella = await api.entrarDelTodo();
  const serie = inventarSerie();
  const id = `${serie.id}@2026-12-08`;
  await mandarCambios(ella, { guardar: [serie, inventarUnDia(serie, '2026-12-08')] });
  await mandarCambios(ella, { quitar: [{ id, version: 1 }] });
  const { rows } = await api.base.query(
    'SELECT texto_cifrado, descripcion_cifrada FROM tareas WHERE usuaria_id = $1 AND clave = $2',
    [api.usuaria.id, id],
  );
  expect(rows).toEqual([{ texto_cifrado: null, descripcion_cifrada: null }]);

  const { body } = await mandarCambios(ella, { soltar: [{ id, version: 2 }] });

  expect(body).toEqual({ versiones: [{ id, version: 0 }], cambiadasEnOtroSitio: [] });
  expect(await leerTareas(ella)).toMatchObject({ tareas: [{ id: serie.id }], diasBorrados: [] });
});

it.each([
  ['el 31, en un mes corto', { repeticion: 'mes', dia: '2027-01-31' }, '2027-02-28', '2027-03-28'],
  ['el 29 de febrero', { repeticion: 'anio', dia: '2028-02-29' }, '2029-02-28', '2029-03-01'],
  ['y vuelve al 29', { repeticion: 'anio', dia: '2028-02-29' }, '2032-02-29', '2032-02-28'],
  ['cada día, al cambiar la hora', { repeticion: 'dia', dia: HOY }, '2027-03-28', '2026-11-30'],
  [
    'el segundo martes',
    { repeticion: 'mes', dia: '2026-12-08', pauta: { porSemana: true } },
    '2027-01-12',
    '2027-01-08',
  ],
] as const)('solo se cambia un día en el que toca: %s', async (_, regla, toca, noToca) => {
  const ella = await api.entrarDelTodo();
  const serie = inventarSerie(regla);
  await mandarCambios(ella, { guardar: [serie] });

  const bien = await mandarCambios(ella, { guardar: [inventarUnDia(serie, toca)] });
  const mal = await mandarCambios(ella, { guardar: [inventarUnDia(serie, noToca)] });

  expect(bien.status).toBe(200);
  expect([mal.status, mal.body.codigo]).toEqual([400, 'DATOS_NO_VALIDOS']);
});

it('un día no se puede colgar de una tarea que no se repite', async () => {
  const ella = await api.entrarDelTodo();
  const suelta = inventarTarea({ dia: HOY });
  await mandarCambios(ella, { guardar: [suelta] });

  expect((await mandarCambios(ella, { guardar: [inventarUnDia(suelta, HOY)] })).status).toBe(400);
});

it('solo llegan los días pedidos, lo pendiente y lo último de cada serie', async () => {
  const ella = await api.entrarDelTodo();
  const serie = inventarSerie({ dia: '2026-01-05', repiteDesde: '2026-01-05' });
  const hechaEl = (dia: string) => inventarUnDia(serie, dia, { hechaEl: dia });
  const guardar = [
    serie,
    hechaEl('2026-01-05'),
    hechaEl('2026-06-29'),
    hechaEl('2026-12-07'),
    inventarTarea({ texto: 'pendiente antigua', dia: '2026-02-01' }),
    inventarTarea({ texto: 'algún día' }),
    inventarTarea({ texto: 'hecha antigua', dia: '2026-02-01', hechaEl: '2026-02-01' }),
    inventarTarea({ texto: 'más adelante', dia: '2027-06-01' }),
    inventarTarea({ texto: 'el último día', dia: '2026-12-31' }),
  ];
  await mandarCambios(ella, { guardar });

  const { tareas } = await leerTareas(ella, '2026-12-01', '2026-12-31');

  expect(tareas.map(({ texto, hechaEl: hecha }) => hecha ?? texto)).toEqual([
    'Regar las plantas',
    'pendiente antigua',
    'algún día',
    'el último día',
    '2026-06-29',
    '2026-12-07',
  ]);
});

it('si otro dispositivo la había cambiado, gana lo último y lo dice', async () => {
  const movil = await api.entrarDelTodo();
  const portatil = await api.entrarOtraVez();
  const tarea = inventarTarea();
  await mandarCambios(movil, { guardar: [tarea] });
  await mandarCambios(movil, { guardar: [{ ...tarea, version: 1, texto: 'Desde el móvil' }] });

  const { body } = await mandarCambios(portatil, {
    guardar: [{ ...tarea, version: 1, texto: 'Desde el portátil' }],
  });

  expect(body).toEqual({
    versiones: [{ id: tarea.id, version: 3 }],
    cambiadasEnOtroSitio: [tarea.id],
  });
  expect((await leerTareas(movil)).tareas).toMatchObject([{ texto: 'Desde el portátil' }]);
});

it('repetir lo mismo porque no llegó la respuesta no avisa de nada', async () => {
  const ella = await api.entrarDelTodo();
  const tarea = inventarTarea({ dia: HOY, hora: '10:00' });
  await mandarCambios(ella, { guardar: [tarea] });

  expect((await mandarCambios(ella, { guardar: [tarea] })).body.cambiadasEnOtroSitio).toEqual([]);
});

it('si los dos completan el mismo día a la vez, queda hecho una sola vez', async () => {
  const movil = await api.entrarDelTodo();
  const portatil = await api.entrarOtraVez();
  const serie = inventarSerie();
  await mandarCambios(movil, { guardar: [serie] });
  const hecha = inventarUnDia(serie, HOY, { hechaEl: HOY });

  const respuestas = await Promise.all(
    [movil, portatil].map((quien) => mandarCambios(quien, { guardar: [hecha] })),
  );

  expect(respuestas.map(({ status }) => status)).toEqual([200, 200]);
  expect((await leerTareas(movil)).tareas.filter(({ hechaEl }) => hechaEl)).toHaveLength(1);
});

it('quitar y soltar también avisan si habían cambiado en otro sitio', async () => {
  const ella = await api.entrarDelTodo();
  const serie = inventarSerie();
  const dia = inventarUnDia(serie, '2026-12-08');
  const otro = inventarUnDia(serie, '2026-12-15');
  const suelta = inventarTarea();
  await mandarCambios(ella, { guardar: [serie, dia, otro, suelta] });

  const vistas = [dia, otro, suelta].map(verVersion);
  const { body } = await mandarCambios(ella, {
    soltar: vistas.slice(0, 1),
    quitar: vistas.slice(1),
  });

  expect(body.cambiadasEnOtroSitio).toEqual([dia.id, otro.id, suelta.id]);
});

it('lo borrado se puede recuperar, y borrarlo dos veces no falla', async () => {
  const ella = await api.entrarDelTodo();
  const tarea = inventarTarea();
  await mandarCambios(ella, { guardar: [tarea] });
  const quitar = [{ id: tarea.id, version: 1 }];
  await mandarCambios(ella, { quitar });
  expect((await mandarCambios(ella, { quitar })).status).toBe(200);
  expect((await leerTareas(ella)).tareas).toEqual([]);

  await mandarCambios(ella, { guardar: [{ ...tarea, version: 2 }] });

  expect((await leerTareas(ella)).tareas).toMatchObject([{ id: tarea.id, version: 3 }]);
});

it('un día borrado dos veces sigue borrado, y soltar lo que no está no falla', async () => {
  const ella = await api.entrarDelTodo();
  const serie = inventarSerie();
  const quitar = [{ id: `${serie.id}@${HOY}`, version: 0 }];
  await mandarCambios(ella, { guardar: [serie], quitar });

  expect((await mandarCambios(ella, { quitar })).status).toBe(200);
  const soltar = [{ id: `${serie.id}@2026-12-08`, version: 0 }];
  expect((await mandarCambios(ella, { soltar })).body.versiones).toEqual(soltar);
});

it('a los 30 días lo borrado se elimina, menos la serie que aún tiene días hechos', async () => {
  const ella = await api.entrarDelTodo();
  const suelta = inventarTarea();
  const serie = inventarSerie();
  const conHistoria = inventarSerie();
  const hecha = inventarUnDia(conHistoria, HOY, { hechaEl: HOY });
  const quitar = [suelta, serie, conHistoria].map(({ id }) => ({ id, version: 1 }));
  await mandarCambios(ella, { guardar: [suelta, serie, conHistoria, hecha] });
  await mandarCambios(ella, { quitar: [{ id: `${serie.id}@2026-12-08`, version: 0 }] });
  await mandarCambios(ella, { quitar });
  const limpiar = () =>
    api.aplicacion.get(TareasService, { strict: false }).eliminarLoBorradoHaceTiempo();

  api.pasar(30 * DIA);
  await limpiar();
  expect(await api.contar('tareas')).toBe(5);

  api.pasar(1);
  await limpiar();
  expect(await api.contar('tareas')).toBe(2);
  const { rows } = await api.base.query('SELECT clave FROM tareas WHERE borrada_en IS NULL');
  expect(rows).toEqual([{ clave: hecha.id }]);
  const { rows: vacias } = await api.base.query(
    'SELECT octet_length(texto_cifrado) AS texto, octet_length(descripcion_cifrada) AS descripcion FROM tareas WHERE borrada_en IS NOT NULL',
  );
  expect(vacias).toEqual([
    { texto: BYTES_DE_UN_TEXTO_VACIO, descripcion: BYTES_DE_UN_TEXTO_VACIO },
  ]);
});

it('olvidar espera a lo que se esté aprendiendo, y no vuelve', async () => {
  const ella = await api.entrarDelTodo();
  await ella.cambiarEn('/tareas/aprendido', { palabras: { yoga: 'salud' } });
  await api.base.query('BEGIN');
  await api.base.query('SELECT id FROM usuarias WHERE id = $1 FOR NO KEY UPDATE', [api.usuaria.id]);
  let haAcabado = false;
  const olvidado = ella.borrarDe('/tareas/aprendido').then((respuesta) => {
    haAcabado = true;
    return respuesta;
  });
  await new Promise((seguir) => setTimeout(seguir, 300));
  expect(haAcabado).toBe(false);
  await api.base.query('COMMIT');
  expect((await olvidado).status).toBe(204);
  expect(await api.contar('palabras_aprendidas')).toBe(0);
});

it('lo aprendido se suma, lo último manda y se puede olvidar', async () => {
  const ella = await api.entrarDelTodo();
  expect((await ella.leerDe('/tareas/aprendido')).body).toEqual({ palabras: {} });

  await ella.cambiarEn('/tareas/aprendido', { palabras: { yoga: 'salud', lana: 'hogar' } });
  await ella.cambiarEn('/tareas/aprendido', { palabras: { lana: 'creativos' } });
  expect((await ella.leerDe('/tareas/aprendido')).body).toEqual({
    palabras: { yoga: 'salud', lana: 'creativos' },
  });

  expect((await ella.borrarDe('/tareas/aprendido')).status).toBe(204);
  expect((await ella.leerDe('/tareas/aprendido')).body).toEqual({ palabras: {} });
});
