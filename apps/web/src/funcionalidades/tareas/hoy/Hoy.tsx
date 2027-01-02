import { redactarFechaEntera } from '../../../compartido/fechas/redactar-dia';
import { Grupo } from '../../../compartido/filas/Grupo';
import { pedirLasDeHoy } from '../datos/repartir';
import { ListaDeTareas } from '../lista/ListaDeTareas';
import type { Tarea } from '../tarea';
import { Vacio } from '../vacio/Vacio';
import { Semana } from './Semana';

interface PropiedadesHoy {
  tareas: Tarea[];
  hoy: string;
  celebrando: string | undefined;
}

export function Hoy({ tareas, hoy, celebrando }: PropiedadesHoy) {
  const { pendientes, hechas, cuantasHechas } = pedirLasDeHoy(tareas, hoy, celebrando);
  const cuenta = `${cuantasHechas} de ${pendientes.length + hechas.length}`;

  return (
    <>
      <Grupo titulo={redactarFechaEntera(hoy)}>
        {pendientes.length > 0 ? (
          <ListaDeTareas tareas={pendientes} />
        ) : (
          <Vacio hueco={cuantasHechas > 0 ? 'todoHecho' : 'hoy'} />
        )}
      </Grupo>
      {hechas.length > 0 && (
        <Grupo titulo="Hecho hoy" descripcion={cuenta}>
          <ListaDeTareas tareas={hechas} />
        </Grupo>
      )}
      <output className="sr-only">{cuantasHechas > 0 && `Hecho hoy: ${cuenta}`}</output>
      <Semana tareas={tareas} hoy={hoy} />
    </>
  );
}
