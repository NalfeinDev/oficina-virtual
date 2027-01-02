import { expect, it } from 'vitest';

import { crearTarea } from '../datos/cambios';
import type { Tarea } from '../tarea';
import { contarDeDondeViene, contarLaProximaVez } from './redactar-ficha';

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
