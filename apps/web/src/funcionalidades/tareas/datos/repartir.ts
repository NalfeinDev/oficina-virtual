import type { Momento } from '../../../compartido/fechas/dias';
import type { Tarea } from '../tarea';
import { estaEnMarcha } from './en-marcha';

const SIN_HORA = '~';

export type TareaConDia = Tarea & { dia: string };

export interface ElDia {
  pendientes: Tarea[];
  pasadas: TareaConDia[];
  hechas: Tarea[];
  cuantasHechas: number;
}

export function pedirElDia(
  tareas: Tarea[],
  dia: string,
  ahora: Momento,
  celebrando?: string,
): ElDia {
  const esHoy = dia === ahora.dia;
  const hechasEseDia = tareas.filter(({ hechaEl }) => hechaEl === dia);
  const pendientes = tareas.filter(
    (tarea) =>
      (dia >= ahora.dia && tarea.dia === dia && sigueALaVista(tarea, celebrando)) ||
      (esHoy && estaEnMarcha(tarea, ahora)),
  );
  const seQuedaron = tareas
    .filter(tieneDia)
    .filter(
      (tarea) =>
        !tarea.hechaEl &&
        tarea.dia < ahora.dia &&
        (esHoy || tarea.dia === dia) &&
        !estaEnMarcha(tarea, ahora),
    );
  return {
    pendientes: ordenarPorDia(pendientes),
    pasadas: ordenarPorDia(seQuedaron),
    hechas: ordenarPorHora(hechasEseDia.filter((tarea) => !pendientes.includes(tarea))),
    cuantasHechas: hechasEseDia.length,
  };
}

export function pedirLasDelDia(tareas: Tarea[], dia: string): Tarea[] {
  return ordenarPorHora(tareas.filter((tarea) => (tarea.hechaEl ?? tarea.dia) === dia));
}

export function pedirLasProximas(tareas: Tarea[], hoy: string, celebrando?: string): Tarea[] {
  return ordenarPorDia(
    tareas.filter((tarea) => sigueALaVista(tarea, celebrando) && tarea.dia && tarea.dia > hoy),
  );
}

export function pedirLasDeAlgunDia(tareas: Tarea[], celebrando?: string): Tarea[] {
  return tareas.filter((tarea) => sigueALaVista(tarea, celebrando) && !tarea.dia);
}

function tieneDia(tarea: Tarea): tarea is TareaConDia {
  return tarea.dia !== undefined;
}

function sigueALaVista({ id, hechaEl }: Tarea, celebrando: string | undefined): boolean {
  return !hechaEl || id === celebrando;
}

function ordenarPorHora(tareas: Tarea[]): Tarea[] {
  return ordenarPor(tareas, ({ hora = SIN_HORA }) => hora);
}

function ordenarPorDia<Alguna extends Tarea>(tareas: Alguna[]): Alguna[] {
  return ordenarPor(tareas, ({ dia = '', hora = SIN_HORA }) => `${dia} ${hora}`);
}

function ordenarPor<Alguna extends Tarea>(
  tareas: Alguna[],
  leer: (tarea: Tarea) => string,
): Alguna[] {
  return tareas.toSorted((una, otra) =>
    leer(una) < leer(otra) ? -1 : Number(leer(una) > leer(otra)),
  );
}
