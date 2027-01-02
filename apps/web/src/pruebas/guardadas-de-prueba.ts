import type { TareaGuardada, Tareas } from '@oficina/contratos/tareas/tarea';

import { desplegarRepetidas, leerTareas } from '../funcionalidades/tareas/datos/repetidas';
import type { Tarea } from '../funcionalidades/tareas/tarea';
import { HOY } from './tareas-de-prueba';

const leerDia = ({ dia = 'algún día' }: Tarea) => dia;

export const guardar = (...tareas: TareaGuardada[]): Tareas => ({ tareas, diasBorrados: [] });

export const verHasta = (guardadas: Tareas, hasta = '2027-01-24', hoy = HOY): Tarea[] =>
  desplegarRepetidas(leerTareas(guardadas, hoy), hoy, hasta).toSorted((una, otra) =>
    leerDia(una).localeCompare(leerDia(otra)),
  );

export const verDias = (guardadas: Tareas, hasta?: string, hoy?: string): string[] =>
  verHasta(guardadas, hasta, hoy).map(leerDia);

export function buscarLaDel(guardadas: Tareas, dia: string): Tarea {
  const tarea = verHasta(guardadas, '2027-12-31').find((una) => una.dia === dia);
  if (!tarea) throw new Error(`No hay nada el ${dia}`);
  return tarea;
}
