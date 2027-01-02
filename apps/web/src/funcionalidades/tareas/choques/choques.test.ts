import { describe, expect, it } from 'vitest';

import { contarChoque } from '../contar-tarea';
import { crearTarea } from '../datos/cambios';
import type { TareaNueva } from '../tarea';
import { buscarChoque, listarLasQueChocan } from './choques';

const AHORA = { dia: '2027-01-02', hora: '11:00' };
const LUNES = '2027-01-04';

const crear = (texto: string, hora: string | undefined, datos: Partial<TareaNueva> = {}) =>
  crearTarea({
    texto,
    departamento: 'hogar',
    dia: LUNES,
    hora,
    duracion: undefined,
    repeticion: undefined,
    ...datos,
  });

function chocar(propia: ReturnType<typeof crear>, ...otras: ReturnType<typeof crear>[]) {
  const choque = buscarChoque([propia, ...otras], propia.id, AHORA);
  return choque && [choque.con.texto, choque.mejorHora];
}

describe('cuándo choca', () => {
  it.each([
    ['17:30', undefined, '17:00', 60, ['otra', '18:00']],
    ['18:00', undefined, '17:00', 60, undefined],
    ['16:30', undefined, '17:00', 60, undefined],
    ['16:45', undefined, '17:00', 60, ['otra', '16:30']],
    ['17:29', undefined, '17:00', undefined, ['otra', '17:30']],
    ['17:30', undefined, '17:00', undefined, undefined],
    ['16:00', 240, '17:00', 60, ['otra', '18:00']],
  ])('%s (%s) con %s (%s): %o', (hora, duracion, suHora, suDuracion, esperado) => {
    expect(
      chocar(crear('una', hora, { duracion }), crear('otra', suHora, { duracion: suDuracion })),
    ).toEqual(esperado);
  });

  it('también si la otra empezó la víspera o esta sigue al día siguiente', () => {
    const fiesta = crear('fiesta', '22:00', { dia: '2027-01-03', duracion: 180 });
    const tren = crear('tren', '00:30');
    expect(chocar(tren, fiesta)).toEqual(['fiesta', '01:00']);
    expect(chocar(fiesta, tren)).toEqual(['tren', '21:30']);
  });

  it('no cuenta lo hecho, lo que no tiene hora ni lo pasado', () => {
    const hecha = { ...crear('hecha', '17:00'), hechaEl: LUNES };
    expect(chocar(crear('una', '17:00'), hecha, crear('sin hora', undefined))).toBeUndefined();
    const pasada = crear('pasada', '17:00', { dia: '2027-01-01' });
    expect(chocar(pasada, { ...pasada, id: 'otra' })).toBeUndefined();
    expect(buscarChoque([], 'no está', AHORA)).toBeUndefined();
  });
});

describe('lo que se repite', () => {
  const clase = crear('clase', '17:00', { dia: '2026-12-28', duracion: 60, repeticion: 'semana' });

  it('cuenta para lo que se apunta', () => {
    expect(chocar(crear('una', '17:15'), clase)).toEqual(['clase', '18:00']);
  });

  it('si la que se repite es la propia, dice qué día choca', () => {
    const propia = { ...clase, dia: LUNES };
    const cita = crear('cita', '17:30', { dia: '2027-01-11' });
    expect(buscarChoque([propia, cita], `${propia.id}@2027-01-18`, AHORA)).toMatchObject({
      con: cita,
      dia: '2027-01-11',
      mejorHora: '16:30',
    });
  });
});

describe('el hueco', () => {
  it('salta lo que también está ocupado', () => {
    const siguiente = crear('siguiente', '18:00', { duracion: 60 });
    const antes = crear('antes', '16:00', { duracion: 60 });
    expect(
      chocar(
        crear('una', '17:00', { duracion: 60 }),
        crear('otra', '17:00', { duracion: 60 }),
        siguiente,
        antes,
      ),
    ).toEqual(['otra', '19:00']);
  });

  it('hoy, nunca propone una hora pasada', () => {
    const hoy = { dia: AHORA.dia };
    expect(
      chocar(crear('una', '11:15', hoy), crear('otra', '11:15', { ...hoy, duracion: 120 })),
    ).toEqual(['otra', '13:15']);
  });

  it('si el día está lleno, no propone nada', () => {
    const todoElDia = crear('todo', '00:00', { duracion: 1440 });
    expect(chocar(crear('una', '10:00'), todoElDia)).toEqual(['todo', undefined]);
  });
});

it('en el mes se marcan las que se pisan, y solo esas', () => {
  const [larga, dentro, tarde, justa] = [
    crear('larga', '10:00', { duracion: 240 }),
    crear('dentro', '11:00'),
    crear('tarde', '13:45'),
    crear('justa', '14:15'),
  ];
  expect(listarLasQueChocan([justa, tarde, dentro, larga], AHORA.dia)).toEqual(
    new Set([larga.id, dentro.id, tarde.id]),
  );
});

it.each([
  ['salud', 60, undefined, 'De 17:00 a 18:00 ya tienes una cita con Emma.'],
  ['gastos', undefined, undefined, 'A las 17:00 ya tienes una cita con Leo.'],
  ['hogar', undefined, 'el lunes', 'El lunes, a las 17:00 ya tienes «Dentista».'],
] as const)('con algo de %s se dice «%s»', (departamento, duracion, otroDia, frase) => {
  expect(contarChoque(crear('Dentista', '17:00', { departamento, duracion }), otroDia)).toBe(frase);
});
