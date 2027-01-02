import { pedirLasDeAlgunDia } from '../datos/repartir';
import type { Tarea } from '../tarea';
import { Vacio } from '../vacio/Vacio';
import { ListaDeTareas } from './ListaDeTareas';
import { PorPaginas } from './PorPaginas';

export function AlgunDia({ tareas }: { tareas: Tarea[] }) {
  const sinDia = pedirLasDeAlgunDia(tareas);
  if (sinDia.length === 0) return <Vacio hueco="algunDia" />;

  return (
    <PorPaginas
      etiqueta="Páginas de Algún día"
      tareas={sinDia}
      renderPagina={(pagina) => <ListaDeTareas tareas={pagina} />}
    />
  );
}
