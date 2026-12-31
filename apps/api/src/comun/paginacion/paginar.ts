import { ELEMENTOS_POR_PAGINA } from '@oficina/contratos/comun/paginacion';

export interface Tramo {
  skip: number;
  take: number;
}

export function calcularTramo(pagina: number): Tramo {
  return { skip: (pagina - 1) * ELEMENTOS_POR_PAGINA, take: ELEMENTOS_POR_PAGINA };
}

export function armarPagina<Elemento>(
  pagina: number,
  elementos: Elemento[],
  totalElementos: number,
) {
  return {
    elementos,
    pagina,
    elementosPorPagina: ELEMENTOS_POR_PAGINA,
    totalElementos,
    totalPaginas: Math.ceil(totalElementos / ELEMENTOS_POR_PAGINA),
  } as const;
}
