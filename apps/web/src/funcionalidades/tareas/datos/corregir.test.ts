import { expect, it } from 'vitest';

import { crearTarea } from './cambios';
import { completarCorreccion, corregirTarea } from './corregir';
import { separarDeLaSerie } from './repetidas';

const HOY = '2027-01-02';
const CITA = { dia: '2027-01-05', hora: '17:00', duracion: 60, repeticion: undefined };
const SUELTA = { dia: undefined, hora: undefined, duracion: undefined, repeticion: undefined };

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

it('en una serie se corrigen todas, menos la que ya iba por su cuenta', () => {
  const serie = crearTarea({
    ...CITA,
    texto: 'Clase',
    departamento: 'estudios',
    repeticion: 'semana',
  });
  const tareas = separarDeLaSerie([serie], `${serie.id}@2027-01-12`);

  const corregidas = corregirTarea(tareas, `${serie.id}@2027-01-19`, { notas: 'aula 3' }, HOY);
  expect(corregidas.map(({ notas }) => notas)).toEqual(['aula 3', '']);
  const suelta = corregirTarea(tareas, `${serie.id}@2027-01-12`, { notas: 'aula 4' }, HOY);
  expect(suelta.map(({ notas }) => notas)).toEqual(['', 'aula 4']);
});

it('al empezar o dejar de repetirse, se sabe desde cuándo', () => {
  const tarea = crearTarea({ ...SUELTA, texto: 'Regar', departamento: 'hogar' });
  const [repetida = tarea] = corregirTarea([tarea], tarea.id, { repeticion: 'dia' }, HOY);
  expect(repetida).toMatchObject({ dia: HOY, repiteDesde: HOY });
  const [otraVez] = corregirTarea([repetida], tarea.id, { repeticion: undefined }, HOY);
  expect(otraVez).toMatchObject({ dia: HOY, repiteDesde: undefined });
});
