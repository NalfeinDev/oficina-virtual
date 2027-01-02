import type { Tareas } from '@oficina/contratos/tareas/tarea';

import type { Tarea } from '../tarea';
import { quitar } from './guardadas';
import type { Alcance } from './mover';
import { abrirSerieDesde, olvidarLosBorrados } from './series';

interface Borrado {
  tarea: Tarea;
  alcance: Alcance;
  hoy: string;
}

export function borrar(guardadas: Tareas, { tarea, alcance, hoy }: Borrado): Tareas {
  if (alcance === 'soloEsta') return quitar(guardadas, tarea.id);
  const { guardadas: abiertas, serie } = abrirSerieDesde(guardadas, tarea.id, hoy);
  return serie ? olvidarLosBorrados(quitar(abiertas, serie.id), serie.id) : guardadas;
}
