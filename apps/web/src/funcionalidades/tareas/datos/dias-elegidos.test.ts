import { describe, expect, it } from 'vitest';

import { buscarLaDel, guardar, verDias } from '../../../pruebas/guardadas-de-prueba';
import { crear, HOY } from '../../../pruebas/tareas-de-prueba';
import type { Tareas } from '@oficina/contratos/tareas/tarea';
import type { Cuando } from '../tarea';
import { completarCorreccion, corregirTarea } from './corregir';
import { mover } from './mover';
import { leerTareas } from './repetidas';

const LUNES = '2027-01-04';
const JUEVES = '2027-01-07';
const FIN = '2027-01-16';

const crearLunesYJueves = () =>
  crear('Regar', {
    dia: LUNES,
    repeticion: 'semana',
    repiteDesde: LUNES,
    pauta: { dias: [0, 3] },
  });
const moverTodas = (guardadas: Tareas, desde: string, dia: string) =>
  mover(guardadas, { tarea: buscarLaDel(guardadas, desde), dia, alcance: 'todas', hoy: HOY });

it('al pasar todas a otro día, cambia el de esa y el otro se queda', () => {
  const movidas = moverTodas(guardar(crearLunesYJueves()), LUNES, '2027-01-05');
  expect(verDias(movidas, FIN)).toEqual(['2027-01-05', JUEVES, '2027-01-12', '2027-01-14']);
});

it('también desde una de las siguientes, sin tocar las de antes', () => {
  const movidas = moverTodas(guardar(crearLunesYJueves()), JUEVES, '2027-01-08');
  expect(verDias(movidas, FIN)).toEqual([LUNES, '2027-01-08', '2027-01-11', '2027-01-15']);
});

it('si empezó hace días, la que se quedó sin hacer no se pierde', () => {
  const serie = { ...crearLunesYJueves(), dia: '2026-12-28', repiteDesde: '2026-12-28' };
  const movidas = moverTodas(guardar(serie), LUNES, '2027-01-05');
  expect(verDias(movidas, FIN)).toEqual([
    '2026-12-31',
    '2027-01-05',
    JUEVES,
    '2027-01-12',
    '2027-01-14',
  ]);
});

it('desde una que se quedó atrás, empieza en la próxima que toque', () => {
  const serie = { ...crearLunesYJueves(), dia: '2026-12-31', repiteDesde: '2026-12-28' };
  const guardadas = {
    ...guardar(serie),
    diasBorrados: [{ id: 'de-otra@2027-01-05', version: 1 }],
  };
  const [tarea = serie] = leerTareas(guardadas, HOY);
  const movidas = mover(guardadas, { tarea, dia: '2027-01-08', alcance: 'todas', hoy: HOY });
  expect(verDias(movidas, FIN)).toEqual([LUNES, '2027-01-08', '2027-01-11', '2027-01-15']);
  expect(movidas.diasBorrados).toEqual(guardadas.diasBorrados);
});

it('cambiar la hora de la serie no toca sus días', () => {
  const [serie, otra] = [crearLunesYJueves(), crear('Barrer')];
  const { tareas } = corregirTarea(guardar(serie, otra), {
    id: `${serie.id}@${LUNES}`,
    cambio: { hora: '10:00' },
    alcance: 'todas',
    hoy: HOY,
  });
  expect(tareas).toMatchObject([{ hora: '10:00', dia: LUNES, pauta: { dias: [0, 3] } }, otra]);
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
