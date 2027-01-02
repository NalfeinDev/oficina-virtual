import type { Repeticion } from '../tarea';
import { buscarDiaDeLaSemana, buscarNumero, type DiaEntendido } from './dia';
import type { Lectura } from './lectura';
import { leerNombreDelDia, NOMBRES_DE_LOS_DIAS } from './nombres-del-calendario';

const CADA_MES_EL_DIA =
  /\b(?:el\s+)?(?:dia\s+)?(?<numero>[12]\d|3[01]|[1-9])\s+de\s+cada\s+mes\b|\btodos\s+los\s+dias\s+(?<otro>[12]\d|3[01]|[1-9])\b/;
const CADA_SEMANA_EL_DIA = new RegExp(
  `\\b(?:cada|todos\\s+los|los)\\s+(?<nombre>${NOMBRES_DE_LOS_DIAS})s?\\b`,
);
const SIN_DIA: [RegExp, Repeticion][] = [
  [/\b(?:todos\s+los\s+dias|cada\s+dia|a\s+diario|diariamente)\b/, 'dia'],
  [/\b(?:todas\s+las\s+semanas|cada\s+semana|semanalmente)\b/, 'semana'],
  [/\b(?:todos\s+los\s+meses|cada\s+mes|mensualmente)\b/, 'mes'],
];
const CADA_PARTE_DEL_DIA =
  /\b(?:cada\s+(?:manana|tarde|noche)|todas\s+las\s+(?:mananas|tardes|noches))\b/;

export interface RepeticionEntendida {
  repeticion: Repeticion;
  cuando: DiaEntendido | undefined;
}

export function leerRepeticion(lectura: Lectura, hoy: string): RepeticionEntendida | undefined {
  const alMes = lectura.leer(CADA_MES_EL_DIA, ({ numero, otro }) =>
    buscarNumero(hoy, Number(numero ?? otro)),
  );
  if (alMes) return { repeticion: 'mes', cuando: { dia: alMes, diasSiYaHaPasado: 0 } };

  const aLaSemana = lectura.leer(CADA_SEMANA_EL_DIA, ({ nombre = '' }) =>
    buscarDiaDeLaSemana(hoy, leerNombreDelDia(nombre)),
  );
  if (aLaSemana) return { repeticion: 'semana', cuando: aLaSemana };

  for (const [patron, repeticion] of SIN_DIA) {
    if (lectura.leer(patron, () => true)) return { repeticion, cuando: undefined };
  }
  return lectura.contiene(CADA_PARTE_DEL_DIA)
    ? { repeticion: 'dia', cuando: undefined }
    : undefined;
}
