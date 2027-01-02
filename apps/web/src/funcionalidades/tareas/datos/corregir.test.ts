import { expect, it } from 'vitest';

import { completarCorreccion } from './corregir';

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
