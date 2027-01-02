import { type ReactNode, useState } from 'react';

import { Paginacion } from '../../../compartido/paginacion/Paginacion';
import type { Tarea } from '../tarea';

const TAREAS_POR_PAGINA = 10;

interface PropiedadesPorPaginas {
  etiqueta: string;
  tareas: Tarea[];
  renderPagina: (tareas: Tarea[]) => ReactNode;
}

export function PorPaginas({ etiqueta, tareas, renderPagina }: PropiedadesPorPaginas) {
  const [elegida, setElegida] = useState(1);
  const totalPaginas = Math.ceil(tareas.length / TAREAS_POR_PAGINA);
  const pagina = Math.min(elegida, totalPaginas);
  const desde = (pagina - 1) * TAREAS_POR_PAGINA;

  return (
    <>
      {renderPagina(tareas.slice(desde, desde + TAREAS_POR_PAGINA))}
      <Paginacion
        etiqueta={etiqueta}
        pagina={pagina}
        totalPaginas={totalPaginas}
        alCambiar={setElegida}
      />
    </>
  );
}
