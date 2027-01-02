import { leerDia, type Momento } from '../../../compartido/fechas/dias';
import type { Tarea, TareaNueva } from '../tarea';
import { cambiarDeDia } from './mover';
import { calcularSiguienteVez, separarDeLaSerie } from './repetidas';

const SIN_HORA = { hora: undefined, duracion: undefined };

export function crearTarea(nueva: TareaNueva): Tarea {
  return {
    descripcion: '',
    ...nueva,
    id: crypto.randomUUID(),
    hechaEl: undefined,
    repiteDesde: nueva.repeticion && nueva.dia,
    vieneDe: undefined,
    sinDias: [],
    apuntadaEl: leerDia(new Date()),
    estabaPara: undefined,
  };
}

export function duplicar({ texto, descripcion, departamento, ...original }: Tarea): Tarea {
  const { dia, hora, duracion, repeticion, pauta } = original;
  return crearTarea({ texto, descripcion, departamento, dia, hora, duracion, repeticion, pauta });
}

export function completar(
  tareas: Tarea[],
  id: string,
  hoy: string,
  hechaEl = hoy,
  hechaALas?: string,
): Tarea[] {
  return separarDeLaSerie(tareas, id).flatMap((tarea) => {
    if (tarea.id !== id || tarea.hechaEl) return [tarea];
    return [{ ...tarea, hechaEl, hechaALas }, ...crearLaSiguiente(tarea, hoy)];
  });
}

export function deshacer(tareas: Tarea[], id: string): Tarea[] {
  return tareas
    .filter(({ vieneDe, hechaEl }) => vieneDe !== id || hechaEl)
    .map((tarea) =>
      tarea.id === id ? { ...tarea, hechaEl: undefined, hechaALas: undefined } : tarea,
    );
}

export function pasarAHoy(tareas: Tarea[], ids: string[], ahora: Momento): Tarea[] {
  return tareas.map((tarea) => {
    if (!ids.includes(tarea.id)) return tarea;
    const laHoraSirve = (tarea.hora ?? '') > ahora.hora;
    return { ...cambiarDeDia(tarea, ahora.dia), ...(!laHoraSirve && SIN_HORA) };
  });
}

function crearLaSiguiente(tarea: Tarea, hoy: string): Tarea[] {
  const { id, dia = hoy } = tarea;
  const siguiente = calcularSiguienteVez(tarea, dia > hoy ? dia : hoy);
  return siguiente
    ? [{ ...tarea, id: crypto.randomUUID(), dia: siguiente, vieneDe: id, estabaPara: undefined }]
    : [];
}
