import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { describe, expect, it } from 'vitest';

import { crearTarea } from '../datos/cambios';
import { FRASES_DE_LOS_AGENTES } from '../vacio/frases';
import { escribirCosas, resumirHoy, saludar } from './resumen';

const HOY = '2027-01-02';

const crear = (texto: string, departamento: Departamento = 'hogar', hora?: string) =>
  crearTarea({
    texto,
    departamento,
    dia: HOY,
    hora,
    duracion: undefined,
    repeticion: undefined,
  });

const resumir = (pendientes: ReturnType<typeof crear>[], cuantasHechas = 0) =>
  resumirHoy({ pendientes, cuantasHechas, pasadas: [], hechas: [] }, 'coordinacion', HOY);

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

  it('cuenta lo que hay y dice lo primero', () => {
    expect(resumir(cinco)).toBe('Hoy tienes cinco cosas. La primera, regar las plantas.');
    expect(resumir([plantas])).toBe('Hoy tienes una cosa: regar las plantas.');
  });

  it('a medias, dice lo que lleva y lo que queda', () => {
    expect(resumir(cinco, 2)).toBe(
      'Ya llevas dos y te quedan cinco. Lo siguiente, regar las plantas.',
    );
    expect(resumir([plantas], 11)).toBe('Ya llevas 11. Solo te queda regar las plantas.');
  });

  it('vacío y terminado no dicen lo mismo', () => {
    expect(resumir([])).toBe(FRASES_DE_LOS_AGENTES.coordinacion.hoy);
    expect(resumir([], 3)).toBe(FRASES_DE_LOS_AGENTES.coordinacion.todoHecho);
  });

  it.each([
    ['salud', '17:00', 'la cita con Emma'],
    ['gastos', undefined, 'algo con Leo'],
  ] as const)('de %s no cuenta el detalle', (departamento, hora, dicho) => {
    expect(resumir([crear('Lo privado', departamento, hora)])).toBe(
      `Hoy tienes una cosa: ${dicho}.`,
    );
  });

  it.each([
    [['La caldera'], 'Solo queda la caldera, que era del jueves. ¿La ponemos hoy?'],
    [['Comprar pan'], 'Solo queda comprar pan, que era del jueves. ¿Lo ponemos hoy?'],
    [['Uno', 'Dos'], 'Solo quedan dos cosas de otros días. ¿Las ponemos hoy?'],
  ])('si solo falta lo de otros días (%s), lo dice', (textos, frase) => {
    const pasadas = textos.map((texto) => ({ ...crear(texto), dia: '2026-12-31' }));
    const dia = { pendientes: [], cuantasHechas: 3, pasadas, hechas: [] };
    expect(resumirHoy(dia, 'hogar', HOY)).toBe(frase);
  });

  it.each(['PEC de inglés', 'Pluto al veterinario'])('«%s» conserva su mayúscula', (texto) => {
    expect(resumir([crear(texto)])).toBe(`Hoy tienes una cosa: ${texto}.`);
  });
});

it('una cosa, varias cosas', () => {
  expect([escribirCosas(1), escribirCosas(3)]).toEqual(['una cosa', 'tres cosas']);
});
