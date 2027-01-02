import { describe, expect, it } from 'vitest';

import { guardar, verDias, verHasta } from '../../../pruebas/guardadas-de-prueba';
import { crear, HOY } from '../../../pruebas/tareas-de-prueba';
import type { Tarea } from '../tarea';
import { completar } from './cambios';
import { buscarTarea, leerTareas } from './repetidas';

const crearSerie = (datos: Partial<Tarea> = {}) =>
  crear('Regar', { repeticion: 'semana', hora: '09:00', ...datos });

describe('en qué días sale lo que se repite', () => {
  it.each([
    ['semana', HOY, HOY, '2027-01-16', [HOY, '2027-01-09', '2027-01-16']],
    ['dia', HOY, HOY, '2027-01-04', [HOY, '2027-01-03', '2027-01-04']],
    ['dia', '2027-03-27', HOY, '2027-03-29', ['2027-03-27', '2027-03-28', '2027-03-29']],
    ['mes', '2027-01-31', HOY, '2027-03-31', ['2027-01-31', '2027-02-28', '2027-03-31']],
    ['mes', '2027-12-31', '2028-02-10', '2028-03-31', ['2028-01-31', '2028-02-29', '2028-03-31']],
    ['anio', '2028-02-29', '2028-02-29', '2030-01-01', ['2028-02-29', '2029-02-28']],
    ['anio', '2028-02-29', '2032-01-01', '2032-12-31', ['2031-02-28', '2032-02-29']],
  ] as const)('cada %s desde el %s, visto el %s', (repeticion, dia, hoy, hasta, dias) => {
    expect(verDias(guardar(crearSerie({ repeticion, dia })), hasta, hoy)).toEqual(dias);
  });

  it('si no se repite, sale una vez', () => {
    expect(verDias(guardar(crear('Regar')))).toEqual([HOY]);
  });

  it('de lo que se quedó sin hacer solo queda la última', () => {
    const diaria = crearSerie({ repeticion: 'dia', dia: '2026-12-20' });
    expect(verDias(guardar(diaria), '2027-01-03')).toEqual(['2027-01-01', HOY, '2027-01-03']);
  });

  it('y si la última se hizo, ninguna de las de antes', () => {
    const diaria = crearSerie({ repeticion: 'dia', dia: '2026-12-20' });
    const hechas = completar(guardar(diaria), `${diaria.id}@2027-01-01`, { hechaEl: HOY });
    expect(verHasta(hechas, HOY).map(({ dia, hechaEl }) => [dia, hechaEl])).toEqual([
      ['2027-01-01', HOY],
      [HOY, undefined],
    ]);
  });

  it.each([
    ['ya acabó y se quedó sin hacer la última', '2026-12-28', ['2026-12-26']],
    ['acaba más adelante', '2027-01-10', ['2026-12-26', HOY, '2027-01-09']],
  ])('si %s', (_, hasta, dias) => {
    const serie = crearSerie({ dia: '2026-12-26', pauta: { hasta } });
    expect(verDias(guardar(serie))).toEqual(dias);
  });

  it('si acaba antes de empezar, no sale', () => {
    expect(verDias(guardar(crearSerie({ pauta: { hasta: '2027-01-01' } })))).toEqual([]);
  });
});

it('marcar un día suelto de una que se repite no toca los demás', () => {
  const serie = crearSerie();
  const id = `${serie.id}@2027-01-09`;
  const hechas = completar(guardar(serie), id, { hechaEl: HOY });

  expect(verHasta(hechas, '2027-01-16')).toMatchObject([
    { dia: HOY },
    { id, hechaEl: HOY, repeticion: 'semana' },
    { dia: '2027-01-16' },
  ]);
});

it('un día borrado no sale, y si es el primero empieza en el siguiente', () => {
  const serie = crearSerie();
  const diasBorrados = [HOY, '2027-01-16'].map((dia) => ({ id: `${serie.id}@${dia}`, version: 1 }));
  expect(verDias({ tareas: [serie], diasBorrados })).toEqual(['2027-01-09', '2027-01-23']);
});

it('un día cuya serie ya no está sigue saliendo solo', () => {
  const suelta = crear('Regar', { id: 'serie@2027-01-01', hechaEl: HOY });
  expect(leerTareas(guardar(suelta), HOY)).toEqual([suelta]);
});

it('si deja de repetirse, se encuentra por el día que se estaba mirando', () => {
  const tarea = crear('Regar');
  expect(buscarTarea([tarea], `${tarea.id}@${HOY}`)).toBe(tarea);
});
