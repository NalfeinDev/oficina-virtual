import {
  contarDiasDelMes,
  contarDiasEntre,
  juntarDia,
  separarDia,
  sumarDias,
} from '@oficina/contratos/comun/dias';
import { buscarDiaDesde } from '@oficina/contratos/tareas/repetir';
import type { Repeticion } from '@oficina/contratos/tareas/repeticion';
import { buscarDiaDeLaSemana, buscarNumero, type DiaEntendido } from './dia';
import type { Lectura } from './lectura';
import {
  leerNombreDelDia,
  leerNombreDelMes,
  NOMBRES_DE_LOS_DIAS,
  NOMBRES_DE_LOS_MESES,
} from './nombres-del-calendario';

const DIAS_DE_LA_SEMANA = 7;
const CADA_MES_EL_DIA =
  /\b(?:el\s+)?(?:dia\s+)?(?<numero>[12]\d|3[01]|[1-9])\s+de\s+cada\s+mes\b|\btodos\s+los\s+dias\s+(?<otro>[12]\d|3[01]|[1-9])\b|\b(?:cada\s+mes|todos\s+los\s+meses),?\s+el\s+(?:dia\s+)?(?<detras>[12]\d|3[01]|[1-9])\b(?!\s*[:.]\d)/;
const UN_DIA = `(?:${NOMBRES_DE_LOS_DIAS})s?`;
const DE_TAL_A_TAL_DIA = new RegExp(
  `\\b(?:de\\s+|todos\\s+los\\s+dias\\s+de\\s+)?(?<primero>${NOMBRES_DE_LOS_DIAS})\\s+a\\s+(?<ultimo>${NOMBRES_DE_LOS_DIAS})\\b`,
);
const VARIOS_DIAS = new RegExp(
  `\\b(?:cada|todos\\s+los|los)\\s+(?<lista>${UN_DIA}(?:(?:\\s*,\\s*|\\s+y\\s+)(?:los\\s+)?${UN_DIA})+)\\b`,
);
const HASTA_TAL_MES = new RegExp(
  `\\bhasta\\s+(?:el\\s+(?<numero>[12]\\d|3[01]|[1-9])\\s+de\\s+|(?:finales\\s+de\\s+|fin\\s+de\\s+))?(?<mes>${NOMBRES_DE_LOS_MESES})(?:\\s+(?:del?\\s+)?(?<anio>20\\d{2}))?\\b`,
);
const CADA_SEMANA_EL_DIA = new RegExp(
  `\\b(?:cada|todos\\s+los|los)\\s+(?<nombre>${NOMBRES_DE_LOS_DIAS})s?\\b`,
);
const SIN_DIA: [RegExp, Repeticion][] = [
  [/\b(?:todos\s+los\s+dias|cada\s+dia|a\s+diario|diariamente)\b/, 'dia'],
  [/\b(?:todas\s+las\s+semanas|cada\s+semana|semanalmente)\b/, 'semana'],
  [/\b(?:todos\s+los\s+meses|cada\s+mes|mensualmente)\b/, 'mes'],
  [/\b(?:todos\s+los\s+anos|cada\s+ano|anualmente)\b/, 'anio'],
];
const CADA_PARTE_DEL_DIA =
  /\b(?:cada\s+(?:manana|tarde|noche)|todas\s+las\s+(?:mananas|tardes|noches))\b/;

export interface RepeticionEntendida {
  repeticion: Repeticion;
  cuando: DiaEntendido | undefined;
  dias?: number[];
}

export function leerRepeticion(lectura: Lectura, hoy: string): RepeticionEntendida | undefined {
  const alMes = lectura.leer(CADA_MES_EL_DIA, ({ numero, otro, detras }) =>
    buscarNumero(hoy, Number(numero ?? otro ?? detras)),
  );
  if (alMes) return { repeticion: 'mes', cuando: { dia: alMes, diasSiYaHaPasado: 0 } };

  const dias = leerVariosDias(lectura);
  if (dias) return { repeticion: 'semana', cuando: buscarElPrimero(hoy, dias), dias };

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

export function leerHasta(lectura: Lectura, hoy: string): string | undefined {
  return lectura.leer(HASTA_TAL_MES, ({ numero, mes = '', anio }) => {
    const elMes = leerNombreDelMes(mes);
    const escribir = (elAnio: number) =>
      juntarDia(elAnio, elMes, Number(numero ?? contarDiasDelMes(elAnio, elMes)));
    if (anio) return escribir(Number(anio));
    const esteAnio = separarDia(hoy).anio;
    const dia = escribir(esteAnio);
    return dia && dia >= hoy ? dia : escribir(esteAnio + 1);
  });
}

function leerVariosDias(lectura: Lectura): number[] | undefined {
  return (
    lectura.leer(DE_TAL_A_TAL_DIA, ({ primero = '', ultimo = '' }) => {
      const desde = leerNombreDelDia(primero);
      const cuantos =
        ((leerNombreDelDia(ultimo) - desde + DIAS_DE_LA_SEMANA) % DIAS_DE_LA_SEMANA) + 1;
      const dias = Array.from(
        { length: cuantos },
        (_, pasan) => (desde + pasan) % DIAS_DE_LA_SEMANA,
      );
      return dias.toSorted((uno, otro) => uno - otro);
    }) ??
    lectura.leer(VARIOS_DIAS, ({ lista = '' }) => {
      const nombres = lista.matchAll(new RegExp(NOMBRES_DE_LOS_DIAS, 'g'));
      const dias = [...new Set([...nombres].map(([nombre]) => leerNombreDelDia(nombre)))];
      return dias.toSorted((uno, otro) => uno - otro);
    })
  );
}

function buscarElPrimero(hoy: string, dias: number[]): DiaEntendido {
  const primero = buscarDiaDesde(hoy, dias);
  const siguiente = buscarDiaDesde(sumarDias(hoy, 1), dias);
  return { dia: primero, diasSiYaHaPasado: primero === hoy ? contarDiasEntre(hoy, siguiente) : 0 };
}
