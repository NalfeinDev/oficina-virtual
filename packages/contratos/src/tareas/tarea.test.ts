import { describe, expect, it } from 'vitest';

import { esquemaAprender } from './aprendido.js';
import { esquemaCambiosDeTareas, esquemaRangoDeTareas } from './tarea.js';

const TAREA = {
  id: '0f8fad5b-d9cb-469f-a165-70867728950e',
  version: 0,
  texto: 'Regar',
  descripcion: '',
  departamento: 'hogar',
  apuntadaEl: '2027-01-02',
};
const SERIE = { ...TAREA, dia: '2027-01-02', repeticion: 'semana', repiteDesde: '2027-01-02' };
const crearVistas = (cuantas: number) =>
  Array.from({ length: cuantas }, () => ({ id: crypto.randomUUID(), version: 1 }));
const mandar = (quitar: object[]) =>
  esquemaCambiosDeTareas.safeParse({ guardar: [], quitar, soltar: [] }).success;
const vale = (tarea: object) =>
  esquemaCambiosDeTareas.safeParse({ guardar: [tarea], quitar: [], soltar: [] }).success;

describe('lo que puede llevar una tarea', () => {
  it.each([
    ['lo mínimo', {}],
    ['200 letras', { texto: 'a'.repeat(200) }],
    ['500 de descripción', { descripcion: 'a'.repeat(500) }],
    ['el 29 de febrero de un bisiesto', { dia: '2028-02-29' }],
    ['de las 23:59 a casi un día después', { dia: '2027-01-02', hora: '23:59', duracion: 1439 }],
  ])('vale con %s', (_, datos) => {
    expect(vale({ ...TAREA, ...datos })).toBe(true);
  });

  it.each([
    ['201 letras', { texto: 'a'.repeat(201) }],
    ['solo espacios', { texto: '   ' }],
    ['501 de descripción', { descripcion: 'a'.repeat(501) }],
    ['el 29 de febrero de un año normal', { dia: '2027-02-29' }],
    ['las 24:00', { dia: '2027-01-02', hora: '24:00' }],
    ['duración sin hora', { dia: '2027-01-02', duracion: 30 }],
    ['la hora en que se hizo, sin el día', { hechaALas: '10:00' }],
    ['pauta sin repetirse', { pauta: { hasta: '2027-06-01' } }],
    ['una versión negativa', { version: -1 }],
  ])('no vale con %s', (_, datos) => {
    expect(vale({ ...TAREA, ...datos })).toBe(false);
  });
});

describe('lo que se repite', () => {
  it.each([
    ['cada semana, unos días', { pauta: { dias: [0, 6] } }, true],
    ['el segundo sábado de cada mes', { repeticion: 'mes', pauta: { porSemana: true } }, true],
    ['hasta un día', { pauta: { hasta: '2027-06-01' } }, true],
    ['sin día', { dia: undefined }, false],
    ['ya hecha', { hechaEl: '2027-01-02' }, false],
    ['un día suelto', { id: `${TAREA.id}@2027-01-02` }, false],
    ['cada mes, los lunes', { repeticion: 'mes', pauta: { dias: [0] } }, false],
    ['en un octavo día', { pauta: { dias: [7] } }, false],
    ['dos veces el mismo día', { pauta: { dias: [1, 1] } }, false],
  ])('%s', (_, datos, esperado) => {
    expect(vale({ ...SERIE, ...datos })).toBe(esperado);
  });
});

it('en un envío, cada una va una vez y como mucho 100', () => {
  const [una] = crearVistas(1);

  expect(mandar(crearVistas(100))).toBe(true);
  expect(mandar(crearVistas(101))).toBe(false);
  expect(mandar([{ ...una }, { ...una }])).toBe(false);
  expect(mandar([])).toBe(false);
});

it.each([
  ['2027-01-01', '2027-01-01', true],
  ['2026-01-01', '2027-02-05', true],
  ['2026-01-01', '2027-02-06', false],
  ['2027-01-02', '2027-01-01', false],
])('del %s al %s: %s', (desde, hasta, esperado) => {
  expect(esquemaRangoDeTareas.safeParse({ desde, hasta }).success).toBe(esperado);
});

it.each([
  [{ yoga: 'salud', '30 min': 'hogar' }, true],
  [{ 'yoga;': 'salud' }, false],
  [{ yoga: 'jefatura' }, false],
])('aprender %o: %s', (palabras, esperado) => {
  expect(esquemaAprender.safeParse({ palabras }).success).toBe(esperado);
});
