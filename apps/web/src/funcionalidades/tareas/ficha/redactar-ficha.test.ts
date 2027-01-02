import { expect, it } from 'vitest';

import { crearTarea } from '../datos/cambios';
import type { Tarea } from '../tarea';
import {
  contarCadaCuantoSeRepite,
  contarCuando,
  contarCuantoFalta,
  contarDeDondeViene,
  contarLaProximaVez,
} from './redactar-ficha';

const HOY = '2027-01-02';
const crear = (datos: Partial<Tarea>): Tarea => ({
  ...crearTarea({
    texto: 'Regar',
    departamento: 'hogar',
    dia: HOY,
    hora: undefined,
    duracion: undefined,
    repeticion: undefined,
    ...datos,
  }),
  ...datos,
});

it.each([
  [{ dia: undefined }, 'Algún día', ''],
  [{}, 'Sábado 2 de enero', 'hoy'],
  [{ hora: '17:00' }, 'Sábado 2 de enero, a las 17:00', 'hoy'],
  [{ hora: '01:30' }, 'Sábado 2 de enero, a la 01:30', 'hoy'],
  [{ hora: '17:00', duracion: 90 }, 'Sábado 2 de enero, de 17:00 a 18:30', '1 h 30 min, hoy'],
  [{ dia: '2026-12-28' }, 'Lunes 28 de diciembre', 'hace 5 días'],
])('%o se lee «%s», «%s»', (datos, cuando, falta) => {
  expect(contarCuando(crear(datos))).toBe(cuando);
  expect(contarCuantoFalta(crear(datos), HOY)).toBe(falta);
});

it('dice cada cuánto se repite', () => {
  expect(contarCadaCuantoSeRepite('dia', HOY)).toBe('Cada día');
  expect(contarCadaCuantoSeRepite('semana', HOY)).toBe('Cada semana, los sábados');
  expect(contarCadaCuantoSeRepite('semana', '2027-01-04')).toBe('Cada semana, los lunes');
  expect(contarCadaCuantoSeRepite('mes', '2027-01-31')).toBe('Cada mes, el día 31');
});

it('la próxima vez, solo si se repite y tiene día', () => {
  expect(contarLaProximaVez(crear({ repeticion: 'semana' }), HOY)).toMatch(/^La próxima, .*9/);
  expect(contarLaProximaVez(crear({ dia: undefined }), HOY)).toBeUndefined();
});

it.each([
  [HOY, 'hoy'],
  ['2027-01-01', 'ayer'],
  ['2026-12-28', 'el 28 de diciembre'],
])('apuntada el %s, «%s»', (apuntadaEl, cuando) => {
  expect(contarDeDondeViene(crear({ apuntadaEl }), HOY)).toBe(`La apuntaste ${cuando}.`);
});
