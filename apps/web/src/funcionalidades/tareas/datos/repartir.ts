import type { Tarea } from '../tarea';

const SIN_HORA = '~';

export interface ElDia {
  pendientes: Tarea[];
  pasadas: Tarea[];
  hechas: Tarea[];
  cuantasHechas: number;
}

export function pedirElDia(tareas: Tarea[], dia: string, hoy: string, celebrando?: string): ElDia {
  const hechasEseDia = tareas.filter(({ hechaEl }) => hechaEl === dia);
  const pendientes = tareas.filter(
    (tarea) => dia >= hoy && tarea.dia === dia && sigueALaVista(tarea, celebrando),
  );
  const seQuedaron = tareas.filter(
    (tarea) => !tarea.hechaEl && tarea.dia && tarea.dia < hoy && (dia === hoy || tarea.dia === dia),
  );
  return {
    pendientes: ordenarPorHora(pendientes),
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

function sigueALaVista({ id, hechaEl }: Tarea, celebrando: string | undefined): boolean {
  return !hechaEl || id === celebrando;
}

function ordenarPorHora(tareas: Tarea[]): Tarea[] {
  return ordenarPor(tareas, ({ hora = SIN_HORA }) => hora);
}

function ordenarPorDia(tareas: Tarea[]): Tarea[] {
  return ordenarPor(tareas, ({ dia = '', hora = SIN_HORA }) => `${dia} ${hora}`);
}

function ordenarPor(tareas: Tarea[], leer: (tarea: Tarea) => string): Tarea[] {
  return tareas.toSorted((una, otra) =>
    leer(una) < leer(otra) ? -1 : Number(leer(una) > leer(otra)),
  );
}
