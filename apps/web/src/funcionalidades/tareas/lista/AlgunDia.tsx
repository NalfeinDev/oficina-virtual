import { use } from 'react';

import { ContextoDelPanel } from '../ContextoDelPanel';
import { pedirLasDeAlgunDia } from '../datos/repartir';
import type { Tarea } from '../tarea';
import { Vacio } from '../vacio/Vacio';
import { ListaDeTareas } from './ListaDeTareas';
import { PorPaginas } from './PorPaginas';
import { Volver } from './Volver';

export function AlgunDia({ tareas, alVolver }: { tareas: Tarea[]; alVolver: () => void }) {
  const { celebrando } = use(ContextoDelPanel);
  const sinDia = pedirLasDeAlgunDia(tareas, celebrando);

  return (
    <>
      <Volver desde="Algún día" alVolver={alVolver} />
      {sinDia.length === 0 && <Vacio hueco="algunDia" conBoton />}
      {sinDia.length > 0 && (
        <PorPaginas
          etiqueta="Páginas de Algún día"
          tareas={sinDia}
          renderPagina={(pagina) => <ListaDeTareas tareas={pagina} conHora={false} />}
        />
      )}
    </>
  );
}
