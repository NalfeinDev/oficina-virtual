import { describe, expect, it } from 'vitest';

import type { Pauta, Repeticion } from '@oficina/contratos/tareas/repeticion';
import {
  abreviarRepeticion,
  redactarCadaCuanto,
  redactarPasarTodas,
  resumirRepeticion,
} from './redactar-repeticion';

const SABADO = '2027-01-02';

it.each<[{ repeticion?: Repeticion; pauta?: Pauta }, string, string | undefined]>([
  [{}, 'Una sola vez.', undefined],
  [{ repeticion: 'dia' }, 'Todos los días', 'Cada día'],
  [{ repeticion: 'semana' }, 'Todos los sábados', 'Cada semana'],
  [{ repeticion: 'semana', pauta: { dias: [0, 3] } }, 'Todos los lunes y jueves', 'L y J'],
  [
    { repeticion: 'semana', pauta: { dias: [0, 2, 5] } },
    'Todos los lunes, miércoles y sábados',
    'L, X y S',
  ],
  [{ repeticion: 'semana', pauta: { dias: [0, 1, 2, 3, 4] } }, 'De lunes a viernes', 'L a V'],
  [{ repeticion: 'semana', pauta: { dias: [3, 4, 5] } }, 'De jueves a sábado', 'J a S'],
  [{ repeticion: 'semana', pauta: { dias: [0, 1, 2, 3, 4, 5, 6] } }, 'Todos los días', 'Cada día'],
  [{ repeticion: 'mes' }, 'El día 2 de cada mes', 'Cada mes'],
  [{ repeticion: 'mes', pauta: { porSemana: true } }, 'El primer sábado de cada mes', 'Cada mes'],
  [{ repeticion: 'anio' }, 'Cada año, el 2 de enero', 'Cada año'],
  [
    { repeticion: 'dia', pauta: { hasta: '2027-06-30' } },
    'Todos los días, hasta el 30 de junio',
    'Cada día',
  ],
])('%j se cuenta entera y en corto', (cada, entera, enCorto) => {
  expect(resumirRepeticion({ ...cada, dia: SABADO })).toBe(entera);
  expect(abreviarRepeticion(cada)).toBe(enCorto);
});

it('dentro de una frase va en minúscula y sin su final', () => {
  expect(redactarCadaCuanto({ repeticion: 'semana', dia: SABADO })).toBe('cada sábado');
  expect(
    redactarCadaCuanto({ repeticion: 'dia', dia: SABADO, pauta: { hasta: '2027-06-30' } }),
  ).toBe('todos los días');
});

describe('pasarlas todas', () => {
  it.each([
    ['dia', undefined, 'Pasar todas al 2 de enero'],
    ['semana', undefined, 'Pasar todas al sábado'],
    ['mes', undefined, 'Pasar todas al día 2'],
    ['mes', { porSemana: true }, 'Pasar todas al primer sábado'],
    ['anio', undefined, 'Pasar todas al 2 de enero'],
  ] as const)('las de cada %s, con la pauta %j', (repeticion, pauta, texto) => {
    expect(redactarPasarTodas({ repeticion, pauta }, SABADO)).toBe(texto);
  });
});
