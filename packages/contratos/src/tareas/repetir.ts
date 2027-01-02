import {
  contarDiasEntre,
  leerDiaDeLaSemana,
  separarDia,
  sumarDias,
  sumarMeses,
} from '../comun/dias.js';
import type { Pauta, Repeticion } from './repeticion.js';

const DIAS_DE_LA_SEMANA = 7;
const MESES_DE_UN_ANIO = 12;

export function calcularSiguiente(
  desde: string,
  repeticion: Repeticion,
  despuesDe: string,
  { dias, porSemana }: Pauta = {},
): string {
  switch (repeticion) {
    case 'dia':
      return sumarDeTantoEnTanto(desde, despuesDe, 1);
    case 'semana':
      return dias
        ? buscarDiaDesde(sumarDias(despuesDe > desde ? despuesDe : desde, 1), dias)
        : sumarDeTantoEnTanto(desde, despuesDe, DIAS_DE_LA_SEMANA);
    case 'mes':
      return sumarPorMeses(desde, despuesDe, 1, porSemana ? repetirEnSuSemana : sumarMeses);
    default:
      return sumarPorMeses(desde, despuesDe, MESES_DE_UN_ANIO, sumarMeses);
  }
}

export interface Regla {
  dia: string;
  repiteDesde: string;
  repeticion: Repeticion;
  pauta?: Pauta | undefined;
}

export function tocaEseDia(
  { dia, repiteDesde, repeticion, pauta }: Regla,
  buscado: string,
): boolean {
  if (buscado <= dia) return buscado === dia;
  return calcularSiguiente(repiteDesde, repeticion, sumarDias(buscado, -1), pauta) === buscado;
}

export function buscarDiaDesde(desde: string, dias: number[]): string {
  const faltan = dias.map(
    (dia) => (dia - leerDiaDeLaSemana(desde) + DIAS_DE_LA_SEMANA) % DIAS_DE_LA_SEMANA,
  );
  return sumarDias(desde, Math.min(...faltan));
}

export function leerOrdenEnElMes(dia: string): number {
  return Math.ceil(separarDia(dia).numero / DIAS_DE_LA_SEMANA);
}

export function cambiarUnoDeSusDias(
  pauta: Pauta | undefined,
  antes: string | undefined,
  despues: string,
): Pauta | undefined {
  if (!pauta?.dias || !antes) return pauta;
  const quedan = pauta.dias.filter((dia) => dia !== leerDiaDeLaSemana(antes));
  const dias = [...new Set([...quedan, leerDiaDeLaSemana(despues)])];
  return { ...pauta, dias: dias.toSorted((uno, otro) => uno - otro) };
}

function sumarDeTantoEnTanto(desde: string, despuesDe: string, cada: number): string {
  const veces = Math.floor(contarDiasEntre(desde, despuesDe) / cada) + 1;
  return sumarDias(desde, Math.max(veces, 1) * cada);
}

function sumarPorMeses(
  desde: string,
  despuesDe: string,
  cada: number,
  sumar: (dia: string, meses: number) => string,
): string {
  const inicio = separarDia(desde);
  const limite = separarDia(despuesDe);
  const meses = (limite.anio - inicio.anio) * MESES_DE_UN_ANIO + limite.mes - inicio.mes;
  const veces = Math.max(Math.floor(meses / cada), 1);
  const primera = sumar(desde, veces * cada);
  return primera > despuesDe ? primera : sumar(desde, (veces + 1) * cada);
}

function repetirEnSuSemana(desde: string, meses: number): string {
  const primero = sumarMeses(sumarDias(desde, 1 - separarDia(desde).numero), meses);
  const elPrimeroIgual = buscarDiaDesde(primero, [leerDiaDeLaSemana(desde)]);
  const dia = sumarDias(elPrimeroIgual, (leerOrdenEnElMes(desde) - 1) * DIAS_DE_LA_SEMANA);
  const sigueEnElMes = separarDia(dia).mes === separarDia(primero).mes;
  return sigueEnElMes ? dia : sumarDias(dia, -DIAS_DE_LA_SEMANA);
}
