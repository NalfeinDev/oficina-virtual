import { expect, it } from 'vitest';

import type { Tarea } from '../tarea';
import { crearTarea } from './cambios';
import { type Cambio, completarCorreccion, corregirTarea } from './corregir';
import type { Alcance } from './mover';
import { separarDeLaSerie } from './repetidas';

const HOY = '2027-01-02';
const CITA = { dia: '2027-01-05', hora: '17:00', duracion: 60, repeticion: undefined };
const SUELTA = { dia: undefined, hora: undefined, duracion: undefined, repeticion: undefined };

const corregir = (tareas: Tarea[], id: string, cambio: Cambio, alcance: Alcance = 'todas') =>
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

it('en una serie se corrigen esa y las que vienen, menos la que ya iba por su cuenta', () => {
  const serie = crearTarea({
    ...CITA,
    texto: 'Clase',
    departamento: 'estudios',
    repeticion: 'semana',
  });
  const tareas = separarDeLaSerie([serie], `${serie.id}@2027-01-12`);

  const corregidas = corregir(tareas, `${serie.id}@2027-01-19`, { descripcion: 'aula 3' });
  expect(corregidas.map(({ descripcion }) => descripcion)).toEqual(['', 'aula 3', '']);
  const suelta = corregir(tareas, `${serie.id}@2027-01-12`, { descripcion: 'aula 4' });
  expect(suelta.map(({ descripcion }) => descripcion)).toEqual(['', 'aula 4']);
});

it('al empezar o dejar de repetirse, se sabe desde cuándo', () => {
  const tarea = crearTarea({ ...SUELTA, texto: 'Regar', departamento: 'hogar' });
  const [repetida = tarea] = corregir([tarea], tarea.id, { repeticion: 'dia' });
  expect(repetida).toMatchObject({ dia: HOY, repiteDesde: HOY });
  const [otraVez] = corregir([repetida], tarea.id, { repeticion: undefined });
  expect(otraVez).toMatchObject({ dia: HOY, repiteDesde: undefined });
});

it('«solo esta» sale de la serie, que sigue igual desde la próxima vez', () => {
  const serie = crearTarea({
    ...CITA,
    dia: HOY,
    texto: 'Clase',
    departamento: 'estudios',
    repeticion: 'semana',
  });
  const [esta, lasDemas] = corregir([serie], serie.id, { hora: '19:00' }, 'soloEsta');
  expect(esta).toMatchObject({ id: serie.id, dia: HOY, hora: '19:00', repeticion: undefined });
  expect(lasDemas).toMatchObject({ dia: '2027-01-09', hora: '17:00', repeticion: 'semana' });
});
