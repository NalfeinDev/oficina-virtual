import type { Tarea } from '../tarea';
import type { Alcance } from './mover';
import { abrirSerieDesde, calcularSiguienteVez, separarDeLaSerie } from './repetidas';

interface Borrado {
  tarea: Tarea;
  alcance: Alcance;
  hoy: string;
}

export function borrar(tareas: Tarea[], { tarea, alcance, hoy }: Borrado): Tarea[] {
  if (alcance === 'todas') {
    const serie = abrirSerieDesde(tareas, tarea.id);
    return serie.tareas.filter(({ id }) => id !== serie.id);
  }
  return separarDeLaSerie(tareas, tarea.id).flatMap((una) => {
    if (una.id !== tarea.id) return [una];
    const sigue = !una.hechaEl && una.dia;
    const siguiente = sigue && calcularSiguienteVez(una, sigue > hoy ? sigue : hoy);
    return siguiente ? [{ ...una, id: crypto.randomUUID(), dia: siguiente }] : [];
  });
}
