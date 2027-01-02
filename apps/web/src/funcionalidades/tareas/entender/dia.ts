import {
  contarDiasDelMes,
  juntarDia,
  leerDiaDeLaSemana,
  separarDia,
  sumarDias,
  sumarMeses,
} from '../../../compartido/fechas/dias';
import type { Lectura } from './lectura';
import {
  leerNombreDelDia,
  leerNombreDelMes,
  NOMBRES_DE_LOS_DIAS,
  NOMBRES_DE_LOS_MESES,
} from './nombres-del-calendario';
import { DEL_UNO_AL_DOCE, leerNumero } from './numeros';

const DIAS_DE_LA_SEMANA = 7;
const SABADO = 5;
const MESES_QUE_SE_MIRAN = 3;
const DE_HOY = /\besta\s+(?:manana|tarde|noche)\b/;
const ANTES = '\\b(?:(?:para|desde|de|a partir de)\\s+)?';
const EL = `${ANTES}(?:(?:el|este|del|al)\\s+)?`;
const NUMERO = '(?<numero>[12]\\d|3[01]|0?[1-9])';
const ANIO = '(?<anio>20\\d{2})';

export interface DiaEntendido {
  dia: string | undefined;
  diasSiYaHaPasado: number;
}

interface FormaDeDecirElDia {
  patron: RegExp;
  calcular: (
    hoy: string,
    grupos: Record<string, string | undefined>,
  ) => string | DiaEntendido | undefined;
}

const FORMAS_DE_DECIR_EL_DIA: FormaDeDecirElDia[] = [
  {
    patron: /\balgun\s+dia\b/,
    calcular: () => ({ dia: undefined, diasSiYaHaPasado: 0 }),
  },
  {
    patron: new RegExp(
      `${EL}(?:(?:${NOMBRES_DE_LOS_DIAS}),?\\s+)?(?:dia\\s+)?${NUMERO}\\s+de\\s+` +
        `(?<mes>${NOMBRES_DE_LOS_MESES})(?:\\s+del?\\s+${ANIO})?\\b`,
    ),
    calcular: (hoy, { numero, mes = '', anio }) =>
      buscarFecha(hoy, Number(numero), leerNombreDelMes(mes), anio),
  },
  {
    patron: new RegExp(
      `${EL}(?:dia\\s+)?(?<![\\d/])(?!1/[24]\\b|3/4\\b)${NUMERO}[/-](?<mes>1[0-2]|0?[1-9])(?:[/-]${ANIO})?(?![\\d/])`,
    ),
    calcular: (hoy, { numero, mes, anio }) => buscarFecha(hoy, Number(numero), Number(mes), anio),
  },
  { patron: new RegExp(`${ANTES}pasado\\s+manana\\b`), calcular: (hoy) => sumarDias(hoy, 2) },
  {
    patron: new RegExp(`${ANTES}(?<!\\b(?:la|esta)\\s)manana\\b`),
    calcular: (hoy) => sumarDias(hoy, 1),
  },
  { patron: new RegExp(`${ANTES}hoy(?:\\s+mismo)?\\b`), calcular: (hoy) => hoy },
  {
    patron: new RegExp(
      `\\b(?:dentro\\s+de|en)\\s+(?<cuantos>\\d{1,2}|${DEL_UNO_AL_DOCE})\\s+(?<que>dia|semana|mes)(?:es|s)?\\b`,
    ),
    calcular: (hoy, { cuantos = '', que }) => sumarPlazo(hoy, leerNumero(cuantos), que),
  },
  {
    patron: new RegExp(
      `${EL}(?<nombre>${NOMBRES_DE_LOS_DIAS})\\s+(?:de\\s+)?(?:la\\s+)?(?:semana\\s+que\\s+viene|proxima\\s+semana)\\b`,
    ),
    calcular: (hoy, { nombre = '' }) =>
      sumarDias(empezarLaSemanaQueViene(hoy), leerNombreDelDia(nombre)),
  },
  {
    patron: new RegExp(`${EL}(?:${NOMBRES_DE_LOS_DIAS}),?\\s+(?:dia\\s+)?${NUMERO}\\b(?![:.]\\d)`),
    calcular: (hoy, { numero }) => buscarNumero(hoy, Number(numero)),
  },
  {
    patron: new RegExp(
      `${EL}(?:(?<proximo>proximo)\\s+)?(?<nombre>${NOMBRES_DE_LOS_DIAS})(?<queViene>\\s+(?:que\\s+viene|proximo))?\\b`,
    ),
    calcular: (hoy, { nombre = '', proximo, queViene }) =>
      buscarDiaDeLaSemana(hoy, leerNombreDelDia(nombre), Boolean(proximo ?? queViene)),
  },
  {
    patron: new RegExp(`${ANTES}(?:la\\s+)?(?:semana\\s+que\\s+viene|proxima\\s+semana)\\b`),
    calcular: empezarLaSemanaQueViene,
  },
  {
    patron: new RegExp(`${EL}(?:mes\\s+que\\s+viene|proximo\\s+mes)\\b`),
    calcular: (hoy) => `${sumarMeses(hoy, 1).slice(0, 7)}-01`,
  },
  {
    patron: new RegExp(`${EL}(?:fin\\s+de\\s+semana|finde)(?:\\s+que\\s+viene)?\\b`),
    calcular: (hoy) => sumarDias(hoy, Math.max(SABADO - leerDiaDeLaSemana(hoy), 0)),
  },
  {
    patron: /\b(?:a|para)\s+(?:final|finales|fin)\s+de\s+mes\b/,
    calcular: (hoy) => {
      const { anio, mes } = separarDia(hoy);
      return juntarDia(anio, mes, contarDiasDelMes(anio, mes));
    },
  },
  {
    patron: new RegExp(
      `\\b(?:para\\s+)?(?:el|al|del)\\s+(?:dia\\s+)?${NUMERO}\\b(?!\\s*[%€:]|\\s+de\\b)`,
    ),
    calcular: (hoy, { numero }) => buscarNumero(hoy, Number(numero)),
  },
];

export function leerDiaDicho(lectura: Lectura, hoy: string): DiaEntendido | undefined {
  for (const { patron, calcular } of FORMAS_DE_DECIR_EL_DIA) {
    const dia = lectura.leer(patron, (grupos) => calcular(hoy, grupos));
    if (dia !== undefined) return typeof dia === 'string' ? { dia, diasSiYaHaPasado: 0 } : dia;
  }
  return lectura.contiene(DE_HOY) ? { dia: hoy, diasSiYaHaPasado: 0 } : undefined;
}

export function buscarDiaDeLaSemana(
  hoy: string,
  diaDeLaSemana: number,
  nuncaHoy = false,
): DiaEntendido {
  const faltan = (diaDeLaSemana - leerDiaDeLaSemana(hoy) + DIAS_DE_LA_SEMANA) % DIAS_DE_LA_SEMANA;
  const dias = faltan === 0 && nuncaHoy ? DIAS_DE_LA_SEMANA : faltan;
  return {
    dia: sumarDias(hoy, dias),
    diasSiYaHaPasado: dias === 0 ? DIAS_DE_LA_SEMANA : 0,
  };
}

export function buscarNumero(hoy: string, numero: number): string | undefined {
  const { anio, mes } = separarDia(hoy);
  return Array.from({ length: MESES_QUE_SE_MIRAN }, (_, meses) => {
    const enElMes = separarDia(sumarMeses(juntarDia(anio, mes, 1) ?? hoy, meses));
    return juntarDia(enElMes.anio, enElMes.mes, numero);
  }).find((dia) => dia !== undefined && dia >= hoy);
}

function buscarFecha(
  hoy: string,
  numero: number,
  mes: number,
  anio: string | undefined,
): string | undefined {
  if (anio) return juntarDia(Number(anio), mes, numero);
  const esteAnio = separarDia(hoy).anio;
  const dia = juntarDia(esteAnio, mes, numero);
  return dia && dia >= hoy ? dia : juntarDia(esteAnio + 1, mes, numero);
}

function sumarPlazo(hoy: string, cuantos: number, que: string | undefined): string {
  if (que === 'mes') return sumarMeses(hoy, cuantos);
  return sumarDias(hoy, que === 'semana' ? cuantos * DIAS_DE_LA_SEMANA : cuantos);
}

function empezarLaSemanaQueViene(hoy: string): string {
  return sumarDias(hoy, DIAS_DE_LA_SEMANA - leerDiaDeLaSemana(hoy));
}
