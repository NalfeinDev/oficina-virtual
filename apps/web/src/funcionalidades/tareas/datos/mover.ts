import { contarDiasEntre, sumarDias } from '../../../compartido/fechas/dias';
import type { Tarea } from '../tarea';
import { calcularSiguienteVez, leerLaSerie, separarDeLaSerie } from './repetidas';

export type Alcance = 'soloEsta' | 'todas';

export interface Movimiento {
  tarea: Tarea;
  dia: string | undefined;
  alcance: Alcance;
  hoy: string;
}

export function mover(tareas: Tarea[], { tarea, dia, alcance, hoy }: Movimiento): Tarea[] {
  if (alcance === 'todas') return moverTodas(tareas, tarea, dia, hoy);
  return separarDeLaSerie(tareas, tarea.id).flatMap((una) => {
    if (una.id !== tarea.id) return [una];
    const suelta = { ...una, dia, repeticion: undefined, repiteDesde: undefined };
    const siguiente = una.dia && calcularSiguienteVez(una, una.dia > hoy ? una.dia : hoy);
    return siguiente
      ? [
          { ...suelta, vieneDe: undefined },
          { ...una, id: crypto.randomUUID(), dia: siguiente },
        ]
      : [suelta];
  });
}

function moverTodas(
  tareas: Tarea[],
  { id, dia: estabaEn }: Tarea,
  dia: string | undefined,
  hoy: string,
): Tarea[] {
  const deLaSerie = leerLaSerie(id);
  return tareas.map((una) => {
    if (una.id !== deLaSerie) return una;
    const conOtroNombre = { ...una, id: crypto.randomUUID() };
    if (!dia) return { ...conOtroNombre, dia };
    const primera = una.dia && estabaEn ? sumarDias(una.dia, contarDiasEntre(estabaEn, dia)) : dia;
    const movida = { ...conOtroNombre, dia: primera, repiteDesde: primera, sinDias: [] };
    return primera < hoy
      ? { ...movida, dia: calcularSiguienteVez(movida, sumarDias(hoy, -1)) }
      : movida;
  });
}
