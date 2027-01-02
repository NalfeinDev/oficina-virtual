import { expect, it } from 'vitest';

import { buscarLaDel, guardar, verDias, verHasta } from '../../../pruebas/guardadas-de-prueba';
import { crear, HOY } from '../../../pruebas/tareas-de-prueba';
import type { Tareas } from '@oficina/contratos/tareas/tarea';
import { completar } from './cambios';
import { type Cambio, completarCorreccion, corregirTarea } from './corregir';
import type { Alcance } from './mover';

const CITA = { dia: '2027-01-05', hora: '17:00', duracion: 60, repeticion: undefined };
const SUELTA = { dia: undefined, hora: undefined, duracion: undefined, repeticion: undefined };

const corregir = (tareas: Tareas, id: string, cambio: Cambio, alcance: Alcance = 'todas') =>
  corregirTarea(tareas, { id, cambio, alcance, hoy: HOY });

it('sin día no hay horas ni repetición', () => {
  expect(completarCorreccion(CITA, { dia: undefined }, HOY)).toEqual(SUELTA);
});

it('sin inicio no hay fin', () => {
  expect(completarCorreccion(CITA, { hora: undefined }, HOY)).toEqual({
    hora: undefined,
    duracion: undefined,
  });
});

it('al cambiar el inicio, la duración se queda', () => {
  expect(completarCorreccion(CITA, { hora: '19:00' }, HOY)).toEqual({ hora: '19:00' });
});

it.each([{ hora: '17:00' }, { repeticion: 'semana' }] as const)('%o pide un día', (cambio) => {
  expect(completarCorreccion(SUELTA, cambio, HOY)).toEqual({ ...cambio, dia: HOY });
});

const crearClase = (dia = CITA.dia) => crear('Clase', { ...CITA, dia, repeticion: 'semana' });

it('en una serie se corrigen esa y las que vienen, menos la que ya iba por su cuenta', () => {
  const serie = crearClase();
  const conUnaAparte = corregir(
    guardar(serie),
    `${serie.id}@2027-01-12`,
    { descripcion: 'aula 4' },
    'soloEsta',
  );
  const { id } = buscarLaDel(conUnaAparte, '2027-01-19');

  const corregidas = corregir(conUnaAparte, id, { descripcion: 'aula 3' });

  expect(
    verHasta(corregidas, '2027-01-31').map(({ dia, descripcion }) => [dia, descripcion]),
  ).toEqual([
    ['2027-01-05', ''],
    ['2027-01-12', 'aula 4'],
    ['2027-01-19', 'aula 3'],
    ['2027-01-26', 'aula 3'],
  ]);
});

it('«todas» desde la primera cambia la serie en su sitio; con días aparte, abre otra', () => {
  const serie = crearClase(HOY);
  const id = `${serie.id}@${HOY}`;
  expect(corregir(guardar(serie), id, { texto: 'Yoga' }).tareas).toMatchObject([
    { id: serie.id, texto: 'Yoga' },
  ]);

  const conUnaHecha = completar(guardar(serie), id, { hechaEl: HOY });
  const { id: siguiente } = buscarLaDel(conUnaHecha, '2027-01-09');
  const corregidas = corregir(conUnaHecha, siguiente, { texto: 'Yoga' });
  expect(verHasta(corregidas, '2027-01-16').map(({ texto }) => texto)).toEqual([
    'Clase',
    'Yoga',
    'Yoga',
  ]);
});

it('al partir una serie, los días borrados siguen borrados', () => {
  const serie = crearClase(HOY);
  const guardadas = {
    ...guardar(serie),
    diasBorrados: [{ id: `${serie.id}@2027-01-16`, version: 1 }],
  };
  const corregidas = corregir(guardadas, `${serie.id}@2027-01-09`, { hora: '19:00' });
  expect(verDias(corregidas, '2027-01-24')).toEqual([HOY, '2027-01-09', '2027-01-23']);
});

it('al empezar o dejar de repetirse, se sabe desde cuándo', () => {
  const tarea = crear('Regar', SUELTA);
  const repetidas = corregir(guardar(tarea), tarea.id, { repeticion: 'dia' });
  expect(repetidas.tareas).toMatchObject([{ id: tarea.id, dia: HOY, repiteDesde: HOY }]);

  const otraVez = corregir(repetidas, `${tarea.id}@${HOY}`, { repeticion: undefined });
  expect(otraVez.tareas).toMatchObject([{ dia: HOY, repiteDesde: undefined }]);
});

it('si una hecha empieza a repetirse, esa sigue hecha', () => {
  const tarea = crear('Regar', { hechaEl: HOY });
  const repetidas = corregir(guardar(tarea), tarea.id, { repeticion: 'semana' }, 'soloEsta');
  expect(verHasta(repetidas, '2027-01-09').map(({ dia, hechaEl }) => [dia, hechaEl])).toEqual([
    [HOY, HOY],
    ['2027-01-09', undefined],
  ]);
});

it('un día de una serie puede empezar la suya propia', () => {
  const serie = crearClase(HOY);
  const id = `${serie.id}@2027-01-09`;
  const dos = corregir(guardar(serie), id, { repeticion: 'mes' }, 'soloEsta');
  expect(verDias(dos, '2027-02-10')).toEqual([
    HOY,
    '2027-01-09',
    '2027-01-16',
    '2027-01-23',
    '2027-01-30',
    '2027-02-06',
    '2027-02-09',
  ]);
});

it('«solo esta» sale de la serie, que sigue igual desde la próxima vez', () => {
  const serie = crearClase(HOY);
  const corregidas = corregir(guardar(serie), `${serie.id}@${HOY}`, { hora: '19:00' }, 'soloEsta');
  expect(verHasta(corregidas, '2027-01-09')).toMatchObject([
    { dia: HOY, hora: '19:00' },
    { dia: '2027-01-09', hora: '17:00', repeticion: 'semana' },
  ]);
});

it.each(['todas', 'soloEsta'] as const)('lo que ya no está no se corrige (%s)', (alcance) => {
  const guardadas = guardar(crear('Barrer'));
  expect(corregir(guardadas, 'no está', { texto: 'Otra' }, alcance)).toBe(guardadas);
});

it('recién apuntada, se corrige desde la primera que queda por hacer', () => {
  const serie = crearClase(HOY);
  const conUnaHecha = completar(guardar(serie), `${serie.id}@${HOY}`, { hechaEl: HOY });
  const corregidas = corregir(conUnaHecha, serie.id, { texto: 'Yoga' });
  expect(verHasta(corregidas, '2027-01-09').map(({ texto }) => texto)).toEqual(['Clase', 'Yoga']);
});

it('si la serie ya acabó, se corrige entera', () => {
  const serie = { ...crearClase(HOY), pauta: { hasta: '2027-01-01' } };
  const { tareas } = corregir(guardar(serie), serie.id, { texto: 'Yoga' });
  expect(tareas).toMatchObject([{ id: serie.id, texto: 'Yoga' }]);
});

it('al cambiar cada cuánto, empieza a contar desde ese día', () => {
  const serie = crearClase(HOY);
  const corregidas = corregir(guardar(serie), `${serie.id}@2027-01-09`, { repeticion: 'mes' });
  expect(verDias(corregidas, '2027-03-31')).toEqual([
    HOY,
    '2027-01-09',
    '2027-02-09',
    '2027-03-09',
  ]);
});
