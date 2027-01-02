import { sumarDias } from '@oficina/contratos/comun/dias';
import type { Repeticion } from '@oficina/contratos/tareas/repeticion';
import { calcularSiguiente } from '@oficina/contratos/tareas/repetir';

import type { Tarea } from '../tarea';

const DIAS_ENTRE_DOS_VECES = {
  dia: 1,
  semana: 7,
  mes: 35,
  anio: 366,
} as const satisfies Record<Repeticion, number>;

export function calcularSiguienteVez(tarea: Tarea, despuesDe: string): string | undefined {
  const { repeticion, repiteDesde, sinDias = [], pauta } = tarea;
  if (!repeticion || !repiteDesde) return undefined;
  const siguiente = calcularSiguiente(repiteDesde, repeticion, despuesDe, pauta);
  if (pauta?.hasta && siguiente > pauta.hasta) return undefined;
  return sinDias.includes(siguiente) ? calcularSiguienteVez(tarea, siguiente) : siguiente;
}

export function buscarElDiaQueToca(serie: Tarea, hoy: string): string | undefined {
  const { dia: primero = hoy, sinDias = [], pauta } = serie;
  const limite = pauta?.hasta && pauta.hasta < hoy ? sumarDias(pauta.hasta, 1) : hoy;
  const ultimo = buscarElUltimoAntesDe(serie, primero, limite);
  if (ultimo && !sinDias.includes(ultimo)) return ultimo;
  if (primero < hoy) return calcularSiguienteVez(serie, sumarDias(hoy, -1));
  if (pauta?.hasta && primero > pauta.hasta) return undefined;
  return sinDias.includes(primero) ? calcularSiguienteVez(serie, primero) : primero;
}

function buscarElUltimoAntesDe(
  { repeticion, repiteDesde, pauta }: Tarea,
  primero: string,
  limite: string,
): string | undefined {
  if (!repeticion || !repiteDesde || primero >= limite) return undefined;
  const cerca = sumarDias(limite, -DIAS_ENTRE_DOS_VECES[repeticion] - 1);
  const siguienteA = (dia: string) => calcularSiguiente(repiteDesde, repeticion, dia, pauta);
  let ultimo = cerca > primero ? siguienteA(cerca) : primero;
  for (let dia = siguienteA(ultimo); dia < limite; dia = siguienteA(dia)) ultimo = dia;
  return ultimo;
}
