import { redactarDiaLargo } from '../../../compartido/fechas/redactar-dia';
import { Grupo } from '../../../compartido/filas/Grupo';
import { pedirLasProximas } from '../datos/repartir';
import type { Tarea } from '../tarea';
import { Vacio } from '../vacio/Vacio';
import { ListaDeTareas } from './ListaDeTareas';
import { PorPaginas } from './PorPaginas';

export function Proximas({ tareas, hoy }: { tareas: Tarea[]; hoy: string }) {
  const proximas = pedirLasProximas(tareas, hoy);
  if (proximas.length === 0) return <Vacio hueco="proximas" />;

  return (
    <PorPaginas
      etiqueta="Páginas de Próximas"
      tareas={proximas}
      renderPagina={(pagina) =>
        Object.entries(Object.groupBy(pagina, ({ dia = '' }) => dia)).map(([dia, delDia = []]) => (
          <Grupo key={dia} titulo={redactarDiaLargo(dia, hoy)}>
            <ListaDeTareas tareas={delDia} />
          </Grupo>
        ))
      }
    />
  );
}
