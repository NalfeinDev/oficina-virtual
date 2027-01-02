import { describe, expect, it } from 'vitest';

import type { Repeticion, Tarea } from '../tarea';
import { crearTarea } from './cambios';
import { type Alcance, mover } from './mover';
import { desplegarRepetidas } from './repetidas';

const HOY = '2027-01-02';

const crear = (dia: string | undefined, repeticion?: Repeticion) =>
  crearTarea({
    texto: 'Regar',
    departamento: 'hogar',
    dia,
    hora: '09:00',
    duracion: undefined,
    repeticion,
  });
const leerDias = (tareas: Tarea[]) =>
  desplegarRepetidas(tareas, HOY, '2027-01-24')
    .map(({ dia = 'algún día' }) => dia)
    .toSorted((uno, otro) => uno.localeCompare(otro));

function moverLaDel(tareas: Tarea[], dia: string, destino: string | undefined, alcance: Alcance) {
  const tarea = desplegarRepetidas(tareas, HOY, '2027-01-31').find((una) => una.dia === dia);
  if (!tarea) throw new Error(`No hay nada el ${dia}`);
  return mover(tareas, { tarea, dia: destino, alcance, hoy: HOY });
}

it('cambia de día, conserva su hora y no toca las demás', () => {
  const otra = crear('2027-01-05');

  expect(moverLaDel([crear(HOY), otra], HOY, '2027-01-07', 'soloEsta')).toMatchObject([
    { dia: '2027-01-07', hora: '09:00' },
    otra,
  ]);
});

describe('una que se repite cada semana', () => {
  const serie = () => [crear(HOY, 'semana')];

  it.each([
    [HOY, '2027-01-05', ['2027-01-05', '2027-01-09', '2027-01-16', '2027-01-23']],
    ['2027-01-09', '2027-01-07', [HOY, '2027-01-07', '2027-01-16', '2027-01-23']],
    ['2027-01-09', undefined, [HOY, '2027-01-16', '2027-01-23', 'algún día']],
  ])('solo la del %s, al %s', (dia, destino, dias) => {
    expect(leerDias(moverLaDel(serie(), dia, destino, 'soloEsta'))).toEqual(dias);
  });

  it.each([
    [HOY, '2027-01-04', ['2027-01-04', '2027-01-11', '2027-01-18']],
    ['2027-01-09', '2027-01-11', ['2027-01-04', '2027-01-11', '2027-01-18']],
    ['2027-01-09', '2027-01-07', ['2027-01-07', '2027-01-14', '2027-01-21']],
    [HOY, undefined, ['algún día']],
  ])('todas, llevando la del %s al %s', (dia, destino, dias) => {
    expect(leerDias(moverLaDel(serie(), dia, destino, 'todas'))).toEqual(dias);
  });

  it('todas, sin tocar lo que no es suyo', () => {
    const otra = crear('2027-01-05');

    expect(moverLaDel([...serie(), otra], HOY, '2027-01-04', 'todas')).toContain(otra);
  });

  it('todas, desde algún día, empiezan donde se sueltan', () => {
    const [dormida] = moverLaDel(serie(), HOY, undefined, 'todas');
    if (!dormida) throw new Error('Falta la tarea');

    expect(
      leerDias(mover([dormida], { tarea: dormida, dia: '2027-01-15', alcance: 'todas', hoy: HOY })),
    ).toEqual(['2027-01-15', '2027-01-22']);
  });
});
