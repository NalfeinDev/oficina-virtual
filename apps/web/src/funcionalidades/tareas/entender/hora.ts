import {
  contarMinutosHasta,
  escribirHora,
  MINUTOS_DE_UN_DIA,
  MINUTOS_DE_UNA_HORA,
} from '../../../compartido/fechas/horas';
import type { Lectura } from './lectura';
import { DEL_UNO_AL_DOCE, leerNumero, PARTES_DE_LA_HORA } from './numeros';

const ULTIMO_MINUTO_DEL_DIA = MINUTOS_DE_UN_DIA - 1;
const MEDIODIA = 12;
const PRIMERA_HORA_QUE_ES_DE_LA_MANANA = 8;
const PRIMERA_HORA_DE_LA_NOCHE = 6;

const crearHora = (fin = '') => `(?<hora${fin}>[01]?\\d|2[0-3]|${DEL_UNO_AL_DOCE})`;
const crearMinutos = (fin = '') =>
  `(?:[:.h](?<minutos${fin}>[0-5]\\d)|\\s+y\\s+(?<mas${fin}>${PARTES_DE_LA_HORA})` +
  `|\\s+menos\\s+(?<menos${fin}>${PARTES_DE_LA_HORA}))?`;
const crearParte = (fin = '') =>
  `(?:\\s+(?:de|por)\\s+la\\s+(?<parte${fin}>manana|tarde|noche|madrugada)|\\s*(?<mitad${fin}>[ap])\\.?m\\b\\.?)?`;
const HORA = crearHora();
const MINUTOS = crearMinutos();
const FINAL = `(?!\\d)(?:\\s*(?:h|horas)\\b)?(?:\\s+en\\s+punto)?${crearParte()}(?![\\p{L}\\d])`;

const DE_TAL_A_TAL = new RegExp(
  `(?<![\\p{L}\\d:.])(?<entrada>(?:(?:a|de|desde|sobre|hacia|para)\\s+)?(?:las?\\s+)?)` +
    `${HORA}${MINUTOS}(?:\\s*h\\b)?${crearParte()}(?:\\s+(?:a|hasta)\\s+|\\s*-\\s*)(?:las?\\s+)?` +
    `${crearHora('Fin')}${crearMinutos('Fin')}(?:\\s*h\\b)?${crearParte('Fin')}(?![\\p{L}\\d:/])` +
    `(?=(?:\\s+(?<siguiente>\\p{L}+))?)`,
  'u',
);
const EMPIEZA_UN_TRAMO = /^(?:de|desde)\s/;
const PUEDE_IR_DETRAS =
  /^(?:de|del|el|en|con|para|por|y|hoy|manana|pasado|esta|este|cada|todos|todas|lunes|martes|miercoles|jueves|viernes|sabado|domingo)$/;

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

const DURANTE = new RegExp(
  `\\bdurante\\s+(?:(?<media>media\\s+hora)|(?<minutosSueltos>\\d{1,3})\\s*min(?:utos?)?` +
    `|(?:(?<horas>\\d{1,2}|${DEL_UNO_AL_DOCE})\\s*)?h(?:oras?)?` +
    `(?:\\s+y\\s+(?<pico>${PARTES_DE_LA_HORA}|\\d{1,2})(?:\\s*min(?:utos)?)?)?)(?![\\p{L}\\d])`,
  'u',
);

export interface HoraEntendida {
  hora: string;
  podriaSerDeNoche: boolean;
  duracion?: number | undefined;
}

type Grupos = Record<string, string | undefined>;

interface TramoDicho {
  inicio: HoraDicha;
  fin: HoraDicha;
}

interface HoraDicha {
  numero: number;
  conCeroDelante: boolean;
  minutos: number;
  parte: string | undefined;
}

export function leerHora(lectura: Lectura): HoraEntendida | undefined {
  const tramo = lectura.leer(DE_TAL_A_TAL, interpretarTramo);
  if (tramo) return decidirTramo(tramo, lectura);
  const entendida = leerHoraSuelta(lectura);
  return entendida && { ...entendida, duracion: lectura.leer(DURANTE, interpretarDuracion) };
}

function leerHoraSuelta(lectura: Lectura): HoraEntendida | undefined {
  for (const forma of FORMAS_DE_DECIR_LA_HORA) {
    const dicha = lectura.leer(forma, interpretarHora);
    if (dicha) return decidirHora(dicha, dicha.parte ?? leerParteSuelta(lectura));
  }
  return lectura.leer(A_MEDIODIA, () => ({ hora: '12:00', podriaSerDeNoche: false }));
}

export function pasarADeNoche(hora: string): string {
  return `${Number(hora.slice(0, 2)) + MEDIODIA}${hora.slice(2)}`;
}

function interpretarHora(grupos: Grupos): HoraDicha {
  const { hora = '', minutos, mas, menos, parte, mitad } = grupos;
  return {
    numero: leerNumero(hora),
    conCeroDelante: hora.startsWith('0'),
    minutos: leerNumero(minutos ?? mas ?? '0') - leerNumero(menos ?? '0'),
    parte: parte ?? mitad,
  };
}

function interpretarTramo(grupos: Grupos): TramoDicho | undefined {
  const { entrada = '', minutos, mas, menos, siguiente } = grupos;
  const inicio = interpretarHora(grupos);
  const fin = interpretarHora({
    hora: grupos['horaFin'],
    minutos: grupos['minutosFin'],
    mas: grupos['masFin'],
    menos: grupos['menosFin'],
    parte: grupos['parteFin'],
    mitad: grupos['mitadFin'],
  });
  const diceQueEsHora =
    /las?\s/.test(entrada) || [minutos, mas, menos, inicio.parte, fin.parte].some(Boolean);
  const loParece =
    EMPIEZA_UN_TRAMO.test(entrada) && (!siguiente || PUEDE_IR_DETRAS.test(siguiente));
  return diceQueEsHora || loParece ? { inicio, fin } : undefined;
}

function interpretarDuracion(grupos: Grupos): number {
  const { media, minutosSueltos, horas = 'una', pico = '0' } = grupos;
  if (media) return leerNumero('media');
  if (minutosSueltos) return Number(minutosSueltos);
  return leerNumero(horas) * MINUTOS_DE_UNA_HORA + leerNumero(pico);
}

function decidirTramo({ inicio, fin }: TramoDicho, lectura: Lectura): HoraEntendida {
  const acaba = fin.parte ? decidirHora(fin, fin.parte).hora : undefined;
  const empieza =
    acaba && !inicio.parte
      ? {
          hora: elegirLaMasCercana(inicio, (hora) => contarMinutosHasta(hora, acaba)),
          podriaSerDeNoche: false,
        }
      : decidirHora(inicio, inicio.parte ?? leerParteSuelta(lectura));
  const termina =
    acaba ?? elegirLaMasCercana(fin, (hora) => contarMinutosHasta(empieza.hora, hora));
  return { ...empieza, duracion: contarMinutosHasta(empieza.hora, termina) || undefined };
}

function elegirLaMasCercana(dicha: HoraDicha, medir: (hora: string) => number): string {
  const enMinutos = dicha.numero * MINUTOS_DE_UNA_HORA + dicha.minutos;
  const una = escribirHora(enMinutos);
  if (noTieneDudas(dicha)) return una;
  const otra = escribirHora(enMinutos + MEDIODIA * MINUTOS_DE_UNA_HORA);
  return (medir(una) || Infinity) < (medir(otra) || Infinity) ? una : otra;
}

function leerParteSuelta(lectura: Lectura): string | undefined {
  const deNoche = lectura.contiene(ES_DE_NOCHE) ? 'noche' : undefined;
  return lectura.leer(PARTE_SUELTA, ({ parte, cada }) => parte ?? cada) ?? deNoche;
}

function decidirHora(dicha: HoraDicha, parte: string | undefined): HoraEntendida {
  const { numero, minutos } = dicha;
  const sinDudas = noTieneDudas(dicha);
  const enHoras = sinDudas ? numero : colocarEnElDia(numero, parte);
  return {
    hora: escribirHora(Math.min(enHoras * MINUTOS_DE_UNA_HORA + minutos, ULTIMO_MINUTO_DEL_DIA)),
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

function noTieneDudas({ numero, conCeroDelante }: HoraDicha): boolean {
  return conCeroDelante || numero > MEDIODIA || numero === 0;
}
