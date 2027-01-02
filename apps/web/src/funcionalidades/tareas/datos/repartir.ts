import type { Tarea } from '../tarea';

const SIN_HORA = '~';

interface LasDeHoy {
  pendientes: Tarea[];
  hechas: Tarea[];
  cuantasHechas: number;
}

export function pedirLasDeHoy(tareas: Tarea[], hoy: string, celebrando?: string): LasDeHoy {
  const hechasHoy = tareas.filter(({ hechaEl }) => hechaEl === hoy);
  const pendientes = tareas.filter(
    ({ id, dia, hechaEl }) => (!hechaEl || id === celebrando) && dia && dia <= hoy,
  );
  return {
    pendientes: [
      ...ordenarPorHora(pendientes.filter(({ dia }) => dia === hoy)),
      ...ordenarPorDia(pendientes.filter(({ dia }) => dia !== hoy)),
    ],
    hechas: ordenarPorHora(hechasHoy.filter((tarea) => !pendientes.includes(tarea))),
    cuantasHechas: hechasHoy.length,
  };
}

export function pedirLasDelDia(tareas: Tarea[], dia: string): Tarea[] {
  return ordenarPorHora(tareas.filter((tarea) => (tarea.hechaEl ?? tarea.dia) === dia));
}

export function pedirLasProximas(tareas: Tarea[], hoy: string): Tarea[] {
  return ordenarPorDia(tareas.filter(({ dia, hechaEl }) => !hechaEl && dia && dia > hoy));
}

export function pedirLasDeAlgunDia(tareas: Tarea[]): Tarea[] {
  return tareas.filter(({ dia, hechaEl }) => !hechaEl && !dia);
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
