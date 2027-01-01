import type { Tramo } from './paginar.js';

interface Grupo {
  antes: number;
  tamanio: number;
}

export function calcularTramoDelGrupo({ skip, take }: Tramo, { antes, tamanio }: Grupo): Tramo {
  const desde = Math.max(skip - antes, 0);
  const hasta = Math.min(skip + take - antes, tamanio);
  return { skip: desde, take: Math.max(hasta - desde, 0) };
}
