import { expect, it } from 'vitest';

import type { Repeticion } from '../tarea';
import { completar, crearTarea, deshacer } from './cambios';
import { desplegarRepetidas } from './repetidas';

const HOY = '2027-01-02';
const FIN = '2027-01-31';

const crear = (repeticion: Repeticion | undefined, dia: string | undefined = HOY) =>
  crearTarea({
    texto: 'Regar',
    departamento: 'hogar',
    dia,
    hora: '09:00',
    duracion: undefined,
    repeticion,
  });
const leerDias = (tareas: ReturnType<typeof crear>[]) => tareas.map(({ dia }) => dia);

it.each([
  ['semana', HOY, FIN, [HOY, '2027-01-09', '2027-01-16', '2027-01-23', '2027-01-30']],
  ['dia', HOY, '2027-01-04', [HOY, '2027-01-03', '2027-01-04']],
  ['mes', '2027-01-31', '2027-03-31', ['2027-01-31', '2027-02-28', '2027-03-31']],
  [undefined, HOY, FIN, [HOY]],
] as const)('lo que se repite cada %s sale en todos sus días', (cada, dia, hasta, dias) => {
  expect(leerDias(desplegarRepetidas([crear(cada, dia)], HOY, hasta))).toEqual(dias);
});

it('lo que se quedó sin hacer no rellena los días que ya pasaron', () => {
  const diaria = crear('dia', '2026-12-30');

  expect(leerDias(desplegarRepetidas([diaria], HOY, '2027-01-03'))).toEqual([
    '2026-12-30',
    HOY,
    '2027-01-03',
  ]);
});

it('ni lo hecho ni lo de algún día se repiten', () => {
  const sinDia = { ...crear('semana'), dia: undefined };
  const hecha = { ...crear('semana'), hechaEl: HOY };

  expect(desplegarRepetidas([sinDia, hecha], HOY, FIN)).toEqual([sinDia, hecha]);
});

it('marcar un día suelto de una que se repite no toca los demás', () => {
  const serie = crear('semana');
  const suelta = `${serie.id}@2027-01-09`;
  const hechas = completar([serie], suelta, HOY);

  expect(hechas).toMatchObject([
    { id: serie.id, hechaEl: undefined, sinDias: ['2027-01-09'] },
    { id: suelta, hechaEl: HOY, repeticion: undefined },
  ]);
  expect(leerDias(desplegarRepetidas(hechas, HOY, '2027-01-16'))).toEqual([
    HOY,
    '2027-01-16',
    '2027-01-09',
  ]);

  const otraVez = completar(deshacer(hechas, suelta), suelta, HOY);
  expect(otraVez).toHaveLength(2);
});

it('al hacer la primera, la siguiente se salta el día que ya se hizo suelto', () => {
  const serie = crear('semana');
  const hechas = completar(completar([serie], `${serie.id}@2027-01-09`, HOY), serie.id, HOY);

  expect(hechas.find(({ vieneDe }) => vieneDe === serie.id)?.dia).toBe('2027-01-16');
});

it('sin un primer día no hay cuándo repetir', () => {
  const sinDia = crearTarea({
    texto: 'Regar',
    departamento: 'hogar',
    dia: undefined,
    hora: undefined,
    duracion: undefined,
    repeticion: 'semana',
  });

  expect(completar([sinDia], sinDia.id, HOY)).toHaveLength(1);
});
