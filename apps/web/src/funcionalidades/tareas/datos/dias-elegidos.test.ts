import { describe, expect, it } from 'vitest';

import { crear, HOY } from '../../../pruebas/tareas-de-prueba';
import type { Cuando, Tarea } from '../tarea';
import { completarCorreccion, corregirTarea } from './corregir';
import { mover } from './mover';
import { desplegarRepetidas } from './repetidas';

const LUNES = '2027-01-04';
const JUEVES = '2027-01-07';

const crearLunesYJueves = () =>
  crear('Regar', {
    dia: LUNES,
    repeticion: 'semana',
    repiteDesde: LUNES,
    pauta: { dias: [0, 3] },
  });
const leerDias = (tareas: Tarea[]) =>
  desplegarRepetidas(tareas, HOY, '2027-01-16').map(({ dia }) => dia);

it('al pasar todas a otro día, cambia el de esa y el otro se queda', () => {
  const serie = crearLunesYJueves();
  expect(
    leerDias(mover([serie], { tarea: serie, dia: '2027-01-05', alcance: 'todas', hoy: HOY })),
  ).toEqual(['2027-01-05', JUEVES, '2027-01-12', '2027-01-14']);
});

it('también desde una de las siguientes, sin tocar las de antes', () => {
  const serie = crearLunesYJueves();
  const tarea = { ...serie, id: `${serie.id}@${JUEVES}`, dia: JUEVES };
  expect(
    leerDias(mover([serie], { tarea, dia: '2027-01-08', alcance: 'todas', hoy: HOY })).toSorted(
      (uno = '', otro = '') => uno.localeCompare(otro),
    ),
  ).toEqual([LUNES, '2027-01-08', '2027-01-11', '2027-01-15']);
});

it('si empezó hace días, la nueva no deja pendientes de antes de hoy', () => {
  const serie = { ...crearLunesYJueves(), dia: '2026-12-28', repiteDesde: '2026-12-28' };
  const cambio = { tarea: serie, dia: '2027-01-05', alcance: 'todas', hoy: HOY } as const;
  expect(leerDias(mover([serie], cambio))).toEqual([
    '2027-01-05',
    JUEVES,
    '2027-01-12',
    '2027-01-14',
  ]);
});

it('cambiar la hora de la serie no toca sus días', () => {
  const serie = crearLunesYJueves();
  const otra = crear('Barrer');
  const [cambiada, igual] = corregirTarea([serie, otra], {
    id: serie.id,
    cambio: { hora: '10:00' },
    alcance: 'todas',
    hoy: HOY,
  });
  expect(cambiada).toMatchObject({ hora: '10:00', dia: LUNES, pauta: { dias: [0, 3] } });
  expect(igual).toBe(otra);
});

describe('al apuntar', () => {
  const elegida: Cuando = {
    dia: HOY,
    hora: undefined,
    duracion: undefined,
    repeticion: 'semana',
    pauta: { dias: [5] },
  };

  it('el día de la tarea se ajusta a los elegidos', () => {
    expect(completarCorreccion(elegida, { pauta: { dias: [0, 3] } }, HOY).dia).toBe(LUNES);
    expect(completarCorreccion(elegida, { pauta: { dias: [0, 5] } }, HOY).dia).toBe(HOY);
  });

  it('y los elegidos, al día', () => {
    expect(completarCorreccion(elegida, { dia: LUNES }, HOY).pauta).toEqual({ dias: [0] });
  });
});
