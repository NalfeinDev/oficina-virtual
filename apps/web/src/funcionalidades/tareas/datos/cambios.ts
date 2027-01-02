import type { Momento } from '../../../compartido/fechas/dias';
import type { Tarea, TareaNueva } from '../tarea';
import { calcularSiguienteVez, separarDeLaSerie } from './repetidas';

const SIN_HORA = { hora: undefined, duracion: undefined };

export function crearTarea(nueva: TareaNueva): Tarea {
  return {
    ...nueva,
    id: crypto.randomUUID(),
    hechaEl: undefined,
    repiteDesde: nueva.repeticion && nueva.dia,
    vieneDe: undefined,
    sinDias: [],
    notas: '',
  };
}

export function completar(tareas: Tarea[], id: string, hoy: string): Tarea[] {
  return separarDeLaSerie(tareas, id).flatMap((tarea) => {
    if (tarea.id !== id || tarea.hechaEl) return [tarea];
    return [{ ...tarea, hechaEl: hoy }, ...crearLaSiguiente(tarea, hoy)];
  });
}

export function deshacer(tareas: Tarea[], id: string): Tarea[] {
  return tareas
    .filter(({ vieneDe, hechaEl }) => vieneDe !== id || hechaEl)
    .map((tarea) => (tarea.id === id ? { ...tarea, hechaEl: undefined } : tarea));
}

export function dejarPara(
  tareas: Tarea[],
  ids: string[],
  dia: string | undefined,
  ahora: Momento,
): Tarea[] {
  return tareas.map((tarea) => {
    if (!ids.includes(tarea.id)) return tarea;
    const laHoraSirve = dia && (dia > ahora.dia || (tarea.hora ?? '') > ahora.hora);
    return { ...tarea, dia, ...(!laHoraSirve && SIN_HORA) };
  });
}

function crearLaSiguiente(tarea: Tarea, hoy: string): Tarea[] {
  const { id, dia = hoy } = tarea;
  const siguiente = calcularSiguienteVez(tarea, dia > hoy ? dia : hoy);
  return siguiente ? [{ ...tarea, id: crypto.randomUUID(), dia: siguiente, vieneDe: id }] : [];
}
