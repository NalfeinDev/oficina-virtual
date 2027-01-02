import { leerDia, type Momento } from '@oficina/contratos/comun/dias';
import type { TareaGuardada, Tareas } from '@oficina/contratos/tareas/tarea';

import type { Tarea, TareaNueva } from '../tarea';
import { cambiarDeDia } from './mover';
import { cambiarUna } from './series';

const SIN_HORA = { hora: undefined, duracion: undefined } as const;

export interface CuandoSeHizo {
  hechaEl: string;
  hechaALas?: string | undefined;
}

export function crearTarea(nueva: TareaNueva): TareaGuardada {
  return {
    descripcion: '',
    ...nueva,
    id: crypto.randomUUID(),
    version: 0,
    repiteDesde: nueva.repeticion && nueva.dia,
    apuntadaEl: leerDia(new Date()),
  };
}

export function duplicar({ texto, descripcion, departamento, ...original }: Tarea): TareaGuardada {
  const { dia, hora, duracion, repeticion, pauta } = original;
  return crearTarea({ texto, descripcion, departamento, dia, hora, duracion, repeticion, pauta });
}

export function completar(guardadas: Tareas, id: string, cuando: CuandoSeHizo): Tareas {
  return cambiarUna(guardadas, id, (tarea) => (tarea.hechaEl ? tarea : { ...tarea, ...cuando }));
}

export function deshacer(guardadas: Tareas, id: string): Tareas {
  return cambiarUna(guardadas, id, (tarea) => ({
    ...tarea,
    hechaEl: undefined,
    hechaALas: undefined,
  }));
}

export function pasarAHoy(guardadas: Tareas, ids: string[], ahora: Momento): Tareas {
  return ids.reduce(
    (quedan, id) =>
      cambiarUna(quedan, id, (tarea) => {
        const laHoraSirve = (tarea.hora ?? '') > ahora.hora;
        return { ...cambiarDeDia(tarea, ahora.dia), ...(!laHoraSirve && SIN_HORA) };
      }),
    guardadas,
  );
}
