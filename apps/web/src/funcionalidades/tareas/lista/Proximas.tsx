import { use } from 'react';

import { redactarDiaLargo } from '../../../compartido/fechas/redactar-dia';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { pedirLasProximas } from '../datos/repartir';
import { Bloque } from '../dia/Bloque';
import type { Tarea } from '../tarea';
import { Vacio } from '../vacio/Vacio';
import { ListaDeTareas } from './ListaDeTareas';
import { PorPaginas } from './PorPaginas';
import { Volver } from './Volver';

export function Proximas({ tareas, alVolver }: { tareas: Tarea[]; alVolver: () => void }) {
  const { hoy, celebrando } = use(ContextoDelPanel);
  const proximas = pedirLasProximas(tareas, hoy, celebrando);

  return (
    <>
      <Volver desde="Próximas" alVolver={alVolver} />
      {proximas.length === 0 && <Vacio hueco="proximas" conBoton />}
      {proximas.length > 0 && (
        <PorPaginas
          etiqueta="Páginas de Próximas"
          tareas={proximas}
          renderPagina={(pagina) =>
            Object.entries(Object.groupBy(pagina, ({ dia = '' }) => dia)).map(
              ([dia, delDia = []]) => (
                <Bloque key={dia} titulo={redactarDiaLargo(dia, hoy)}>
                  <ListaDeTareas tareas={delDia} />
                </Bloque>
              ),
            )
          }
        />
      )}
    </>
  );
}
