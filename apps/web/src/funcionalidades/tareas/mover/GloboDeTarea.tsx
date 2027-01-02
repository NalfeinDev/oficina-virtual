import { Globo } from '../../../compartido/interfaz/globo';
import type { Correcciones } from '../datos/corregir';
import type { Alcance } from '../datos/mover';
import { buscarTarea } from '../datos/repetidas';
import { FichaDeTarea } from '../ficha/FichaDeTarea';
import type { Tarea } from '../tarea';
import { useTareas } from '../tareas.consultas';
import { CambiarDia } from './CambiarDia';
import { SoloEstaOTodas } from './SoloEstaOTodas';

const ETIQUETAS = {
  ficha: 'La tarea',
  dia: 'Cambiar día',
  pregunta: '¿Solo esta o todas?',
} as const;

export type Vista =
  | { que: 'ficha'; id: string }
  | { que: 'dia'; id: string }
  | { que: 'pregunta'; tarea: Tarea; hacer: (alcance: Alcance) => void };

interface PropiedadesGloboDeTarea {
  vista: Vista | undefined;
  origen: Element | null;
  alVer: (vista: Vista) => void;
  alMover: (tarea: Tarea, dia: string | undefined) => void;
  alCambiar: (tarea: Tarea, cambio: Correcciones) => void;
  alBorrar: (tarea: Tarea) => void;
  alCerrar: () => void;
  devolverElFoco: () => HTMLElement | null;
}

export function GloboDeTarea({
  vista,
  origen,
  alVer,
  alMover,
  alCambiar,
  alBorrar,
  alCerrar,
  devolverElFoco,
}: PropiedadesGloboDeTarea) {
  const tareas = useTareas();
  const tarea = vista && (vista.que === 'pregunta' ? vista.tarea : buscarTarea(tareas, vista.id));

  return (
    <Globo
      etiqueta={ETIQUETAS[vista?.que ?? 'ficha']}
      estaAbierto={tarea !== undefined}
      origen={origen}
      alCerrar={alCerrar}
      devolverElFoco={devolverElFoco}
    >
      {vista?.que === 'ficha' && tarea && (
        <FichaDeTarea
          key={tarea.id}
          tarea={tarea}
          alCambiarDia={() => alVer({ que: 'dia', id: tarea.id })}
          alBorrar={() => alBorrar(tarea)}
          alCerrar={alCerrar}
        />
      )}
      {vista?.que === 'dia' && tarea && (
        <CambiarDia
          tarea={tarea}
          alElegirDia={(dia) => alMover(tarea, dia)}
          alElegirHoras={(cambio) => alCambiar(tarea, cambio)}
        />
      )}
      {vista?.que === 'pregunta' && (
        <SoloEstaOTodas
          tarea={vista.tarea}
          alCancelar={alCerrar}
          alElegir={(alcance) => {
            alCerrar();
            vista.hacer(alcance);
          }}
        />
      )}
    </Globo>
  );
}
