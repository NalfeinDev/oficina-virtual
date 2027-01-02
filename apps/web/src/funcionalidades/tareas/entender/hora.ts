import type { Lectura } from './lectura';
import { DEL_UNO_AL_DOCE, leerNumero, PARTES_DE_LA_HORA } from './numeros';

const MINUTOS_DE_UNA_HORA = 60;
const ULTIMO_MINUTO_DEL_DIA = 24 * MINUTOS_DE_UNA_HORA - 1;
const MEDIODIA = 12;
const PRIMERA_HORA_QUE_ES_DE_LA_MANANA = 8;
const PRIMERA_HORA_DE_LA_NOCHE = 6;

const HORA = `(?<hora>[01]?\\d|2[0-3]|${DEL_UNO_AL_DOCE})`;
const MINUTOS =
  `(?:[:.h](?<minutos>[0-5]\\d)|\\s+y\\s+(?<mas>${PARTES_DE_LA_HORA})` +
  `|\\s+menos\\s+(?<menos>${PARTES_DE_LA_HORA}))?`;
const PARTE =
  '(?:\\s+(?:de|por)\\s+la\\s+(?<parte>manana|tarde|noche|madrugada)|\\s*(?<mitad>[ap])\\.?m\\b\\.?)?';
const HASTA = `(?:\\s+(?:a|hasta)\\s+las?\\s+(?:\\d{1,2}|${DEL_UNO_AL_DOCE})(?:[:.]\\d{2})?)?`;
const FINAL = `(?!\\d)(?:\\s*(?:h|horas)\\b)?(?:\\s+en\\s+punto)?${HASTA}${PARTE}(?![\\p{L}\\d])`;

const FORMAS_DE_DECIR_LA_HORA = [
  new RegExp(`\\b(?:a|sobre|hacia|para|desde|de)\\s+las?\\s+${HORA}${MINUTOS}${FINAL}`, 'u'),
  new RegExp(`\\b(?<hora>[01]?\\d|2[0-3]):(?<minutos>[0-5]\\d)${FINAL}`, 'u'),
  new RegExp(`\\b(?<hora>1[3-9]|2[0-3])(?:[.h](?<minutos>[0-5]\\d))?\\s?h?(?<=h|h\\d\\d)\\b`, 'u'),
  /\b(?<hora>1[0-2]|[1-9])\s?(?<mitad>[ap])\.?m\b\.?/u,
];
const A_MEDIODIA = /\bal?\s+mediodia\b/u;
const PARTE_SUELTA =
  /\b(?:(?:por|en)\s+la|esta|de)\s+(?<parte>manana|tarde|noche|madrugada)\b|\bcada\s+(?<cada>noche|tarde)\b/u;
const ES_DE_NOCHE = /\b(?:cen(?:a|ar|amos|as)|copas|noche)\b/u;

export interface HoraEntendida {
  hora: string;
  podriaSerDeNoche: boolean;
}

interface HoraDicha {
  numero: number;
  conCeroDelante: boolean;
  minutos: number;
  parte: string | undefined;
}

export function leerHora(lectura: Lectura): HoraEntendida | undefined {
  for (const forma of FORMAS_DE_DECIR_LA_HORA) {
    const dicha = lectura.leer(forma, interpretarHora);
    if (dicha) return decidirHora(dicha, dicha.parte ?? leerParteSuelta(lectura));
  }
  return lectura.leer(A_MEDIODIA, () => ({ hora: '12:00', podriaSerDeNoche: false }));
}

export function pasarADeNoche(hora: string): string {
  return `${Number(hora.slice(0, 2)) + MEDIODIA}${hora.slice(2)}`;
}

function interpretarHora(grupos: Record<string, string | undefined>): HoraDicha {
  const { hora = '', minutos, mas, menos, parte, mitad } = grupos;
  return {
    numero: leerNumero(hora),
    conCeroDelante: hora.startsWith('0'),
    minutos: leerNumero(minutos ?? mas ?? '0') - leerNumero(menos ?? '0'),
    parte: parte ?? mitad,
  };
}

function leerParteSuelta(lectura: Lectura): string | undefined {
  const deNoche = lectura.contiene(ES_DE_NOCHE) ? 'noche' : undefined;
  return lectura.leer(PARTE_SUELTA, ({ parte, cada }) => parte ?? cada) ?? deNoche;
}

function decidirHora(dicha: HoraDicha, parte: string | undefined): HoraEntendida {
  const { numero, conCeroDelante, minutos } = dicha;
  const sinDudas = conCeroDelante || numero > MEDIODIA || numero === 0;
  const enHoras = sinDudas ? numero : colocarEnElDia(numero, parte);
  return {
    hora: escribirHora(enHoras * MINUTOS_DE_UNA_HORA + minutos),
    podriaSerDeNoche: !sinDudas && !parte && enHoras < MEDIODIA,
  };
}

function colocarEnElDia(numero: number, parte: string | undefined): number {
  const deTarde = (numero % MEDIODIA) + MEDIODIA;
  switch (parte) {
    case 'manana':
      return numero;
    case 'madrugada':
    case 'a':
      return numero % MEDIODIA;
    case 'tarde':
    case 'p':
      return deTarde;
    case 'noche':
      return numero >= PRIMERA_HORA_DE_LA_NOCHE ? numero + MEDIODIA : numero;
    default:
      return numero < PRIMERA_HORA_QUE_ES_DE_LA_MANANA ? deTarde : numero;
  }
}

function escribirHora(minutosDelDia: number): string {
  const minutos = Math.min(minutosDelDia, ULTIMO_MINUTO_DEL_DIA);
  const horas = Math.floor(minutos / MINUTOS_DE_UNA_HORA);
  return `${enDosCifras(horas)}:${enDosCifras(minutos % MINUTOS_DE_UNA_HORA)}`;
}

function enDosCifras(numero: number): string {
  return String(numero).padStart(2, '0');
}
