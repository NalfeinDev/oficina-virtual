import { leerDiaDeLaSemana, separarDia } from '@oficina/contratos/comun/dias';
import {
  enMayuscula,
  redactarDiaDeLaSemana,
  redactarDiaYMes,
} from '../../../compartido/fechas/redactar-dia';
import { leerOrdenEnElMes } from '@oficina/contratos/tareas/repetir';
import type { Pauta, Repeticion } from '@oficina/contratos/tareas/repeticion';
import { TEXTOS_DE_LA_REPETICION } from '../tarea';

export const INICIALES = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
export const NOMBRES = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados', 'domingos'];
const ORDENES = ['primer', 'segundo', 'tercer', 'cuarto', 'último'];
const MINIMO_DE_UN_TRAMO = 3;

export interface Repetida {
  repeticion?: Repeticion | undefined;
  pauta?: Pauta | undefined;
  dia: string;
}

export function resumirRepeticion({ repeticion, pauta = {}, dia }: Repetida): string {
  if (!repeticion) return 'Una sola vez.';
  const cuando = {
    dia: () => 'Todos los días',
    semana: () => nombrarLosDias(pauta.dias ?? [leerDiaDeLaSemana(dia)]),
    mes: () => `${nombrarElDelMes(dia, pauta.porSemana)} de cada mes`,
    anio: () => `Cada año, el ${redactarDiaYMes(dia)}`,
  }[repeticion]();
  return pauta.hasta ? `${cuando}, hasta el ${redactarDiaYMes(pauta.hasta)}` : cuando;
}

export function redactarCadaCuanto({ repeticion, pauta, dia }: Repetida): string {
  const suDia = pauta?.dias ?? [leerDiaDeLaSemana(dia)];
  if (repeticion === 'semana' && suDia.length === 1) {
    return `cada ${quitarElPlural(NOMBRES[suDia[0] ?? 0])}`;
  }
  const entera = resumirRepeticion({ repeticion, dia, pauta: { ...pauta, hasta: undefined } });
  return entera.charAt(0).toLowerCase() + entera.slice(1);
}

export function redactarPasarTodas(
  { repeticion, pauta }: Omit<Repetida, 'dia'>,
  dia: string,
): string {
  const suDia = {
    dia: () => redactarDiaYMes(dia),
    semana: () => redactarDiaDeLaSemana(dia).toLowerCase(),
    mes: () => nombrarElDelMes(dia, pauta?.porSemana).replace(/^El /, ''),
    anio: () => redactarDiaYMes(dia),
  }[repeticion ?? 'dia']();
  return `Pasar todas al ${suDia}`;
}

export function abreviarRepeticion({
  repeticion,
  pauta,
}: Pick<Repetida, 'repeticion' | 'pauta'>): string | undefined {
  const dias = pauta?.dias ?? [];
  if (!repeticion) return undefined;
  if (repeticion !== 'semana' || dias.length < 2) return TEXTOS_DE_LA_REPETICION[repeticion];
  if (dias.length === INICIALES.length) return TEXTOS_DE_LA_REPETICION.dia;
  const iniciales = INICIALES.filter((_, dia) => dias.includes(dia));
  return sonSeguidos(dias) ? `${iniciales[0]} a ${iniciales.at(-1)}` : enumerar(iniciales);
}

export function nombrarElDelMes(dia: string, porSemana = false): string {
  if (!porSemana) return `El día ${separarDia(dia).numero}`;
  const orden = ORDENES[leerOrdenEnElMes(dia) - 1];
  return `El ${orden} ${redactarDiaDeLaSemana(dia).toLowerCase()}`;
}

function nombrarLosDias(dias: number[]): string {
  if (dias.length === NOMBRES.length) return 'Todos los días';
  const nombres = NOMBRES.filter((_, dia) => dias.includes(dia));
  if (!sonSeguidos(dias)) return enMayuscula(`todos los ${enumerar(nombres)}`);
  return `De ${quitarElPlural(nombres[0])} a ${quitarElPlural(nombres.at(-1))}`;
}

function sonSeguidos(dias: number[]): boolean {
  const [primero = 0] = dias;
  return (
    dias.length >= MINIMO_DE_UN_TRAMO && dias.every((dia, posicion) => dia === primero + posicion)
  );
}

function quitarElPlural(nombre = ''): string {
  return nombre.replace(/os$/, 'o');
}

function enumerar(nombres: string[]): string {
  const ultimo = nombres.at(-1) ?? '';
  return nombres.length > 1 ? `${nombres.slice(0, -1).join(', ')} y ${ultimo}` : ultimo;
}
