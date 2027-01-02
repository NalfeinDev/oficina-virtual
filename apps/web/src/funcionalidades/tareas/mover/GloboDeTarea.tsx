import { Globo } from '../../../compartido/interfaz/globo';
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
  | { que: 'dia'; tarea: Tarea }
  | { que: 'pregunta'; tarea: Tarea; hacer: (alcance: Alcance) => void };

interface PropiedadesGloboDeTarea {
  vista: Vista | undefined;
  origen: Element | null;
  alVer: (vista: Vista) => void;
  alMover: (tarea: Tarea, dia: string | undefined) => void;
  alBorrar: (tarea: Tarea) => void;
  alCerrar: () => void;
  devolverElFoco: () => HTMLElement | null;
}

export function GloboDeTarea({
  vista,
  origen,
  alVer,
  alMover,
  alBorrar,
  alCerrar,
  devolverElFoco,
}: PropiedadesGloboDeTarea) {
  const tareas = useTareas();
  const deLaFicha = vista?.que === 'ficha' ? buscarTarea(tareas, vista.id) : undefined;
  const estaAbierto = vista !== undefined && (vista.que !== 'ficha' || deLaFicha !== undefined);

  return (
    <Globo
      etiqueta={ETIQUETAS[vista?.que ?? 'ficha']}
      estaAbierto={estaAbierto}
      origen={origen}
      alCerrar={alCerrar}
      devolverElFoco={devolverElFoco}
    >
      {deLaFicha && (
        <FichaDeTarea
          key={deLaFicha.id}
          tarea={deLaFicha}
          alCambiarDia={() => alVer({ que: 'dia', tarea: deLaFicha })}
          alBorrar={() => alBorrar(deLaFicha)}
          alCerrar={alCerrar}
        />
      )}
      {vista?.que === 'dia' && (
        <CambiarDia tarea={vista.tarea} alElegir={(dia) => alMover(vista.tarea, dia)} />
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
