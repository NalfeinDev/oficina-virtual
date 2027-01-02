import { describe, expect, it } from 'vitest';

import { crearTarea } from '../datos/cambios';
import { escribirCosas, resumirHoy, saludar } from './resumen';

const HOY = '2027-01-02';

const crear = (texto: string) =>
  crearTarea({
    texto,
    departamento: 'hogar',
    dia: HOY,
    hora: undefined,
    duracion: undefined,
    repeticion: undefined,
  });

const resumir = (pendientes: ReturnType<typeof crear>[], cuantasHechas = 0) =>
  resumirHoy({ pendientes, cuantasHechas, pasadas: [], hechas: [] });

describe('el saludo', () => {
  it.each([
    ['05:59', 'Buenas noches'],
    ['06:00', 'Buenos días'],
    ['13:59', 'Buenos días'],
    ['14:00', 'Buenas tardes'],
    ['20:59', 'Buenas tardes'],
    ['21:00', 'Buenas noches'],
  ])('a las %s, «%s»', (hora, saludo) => {
    expect(saludar(hora, 'coordinacion')).toBe(saludo);
  });

  it('los demás agentes dicen quiénes son', () => {
    expect(saludar('10:00', 'salud')).toBe('Buenos días, soy Emma');
  });
});

describe('el resumen del día', () => {
  const plantas = crear('Regar las plantas');
  const cinco = [plantas, ...Array.from({ length: 4 }, () => crear('Otra'))];

  it('cuenta lo que hay, sin nombrarlo', () => {
    expect(resumir(cinco)).toBe('Hoy tienes cinco cosas.');
    expect(resumir([plantas])).toBe('Hoy tienes una cosa.');
  });

  it('a medias, dice lo que lleva y lo que queda', () => {
    expect(resumir(cinco, 2)).toBe('Ya llevas dos y te quedan cinco.');
    expect(resumir([plantas], 11)).toBe('Ya llevas 11 y te queda una.');
  });

  it('vacío y terminado no dicen lo mismo', () => {
    expect(resumir([])).toBe('Hoy no tienes nada apuntado.');
    expect(resumir([], 3)).toBe('Lo de hoy, todo hecho.');
  });

  it.each([
    [['La caldera'], 'Queda una cosa de otros días.'],
    [['Uno', 'Dos'], 'Quedan dos cosas de otros días.'],
  ])('si solo falta lo de otros días (%s), lo dice', (textos, frase) => {
    const pasadas = textos.map((texto) => ({ ...crear(texto), dia: '2026-12-31' }));
    expect(resumirHoy({ pendientes: [], cuantasHechas: 3, pasadas, hechas: [] })).toBe(frase);
  });
});

it('una cosa, varias cosas', () => {
  expect([escribirCosas(1), escribirCosas(3)]).toEqual(['una cosa', 'tres cosas']);
});
