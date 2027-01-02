import { Globo } from '../../../compartido/interfaz/globo';
import type { Correcciones } from '../datos/corregir';
import type { Alcance } from '../datos/mover';
import { buscarTarea } from '../datos/repetidas';
import type { Tarea } from '../tarea';
import { useTareas } from '../tareas.consultas';
import { ElegirAgente } from '../apuntar/ElegirAgente';
import { ElegirRepeticion } from '../apuntar/ElegirRepeticion';
import { ElegirHoras } from '../horas/ElegirHoras';
import type { Dato } from './ContextoDeMover';
import { CambiarDia } from './CambiarDia';
import { SoloEstaOTodas } from './SoloEstaOTodas';

const ETIQUETAS = {
  dia: 'Cambiar día',
  hora: 'Hora',
  repetir: 'Repetir',
  agente: 'Con quién',
  pregunta: '¿Solo esta o todas?',
} as const;

export type Vista =
  { que: Dato; id: string } | { que: 'pregunta'; tarea: Tarea; hacer: (alcance: Alcance) => void };

interface PropiedadesGloboDeTarea {
  vista: Vista | undefined;
  origen: Element | null;
  alMover: (tarea: Tarea, dia: string | undefined) => void;
  alCambiar: (tarea: Tarea, cambio: Correcciones) => void;
  alCerrar: () => void;
  devolverElFoco: () => HTMLElement | null;
}

export function GloboDeTarea({
  vista,
  origen,
  alMover,
  alCambiar,
  alCerrar,
  devolverElFoco,
}: PropiedadesGloboDeTarea) {
  const tareas = useTareas();
  const tarea = vista && (vista.que === 'pregunta' ? vista.tarea : buscarTarea(tareas, vista.id));
  const cambiarYCerrar = (cambio: Correcciones) => {
    alCerrar();
    if (tarea) alCambiar(tarea, cambio);
  };

  return (
    <Globo
      seCierraDesdeFuera={vista?.que !== 'pregunta'}
      etiqueta={ETIQUETAS[vista?.que ?? 'dia']}
      estaAbierto={tarea !== undefined}
      origen={origen}
      alCerrar={alCerrar}
      devolverElFoco={devolverElFoco}
    >
      {vista?.que === 'dia' && tarea && (
        <CambiarDia
          tarea={tarea}
          alElegirDia={(dia) => alMover(tarea, dia)}
          alElegirHoras={(cambio) => alCambiar(tarea, cambio)}
        />
      )}
      {vista?.que === 'hora' && tarea && (
        <ElegirHoras {...tarea} alElegir={(cambio) => alCambiar(tarea, cambio)} />
      )}
      {vista?.que === 'repetir' && tarea && (
        <ElegirRepeticion elegida={tarea.repeticion} alElegir={cambiarYCerrar} />
      )}
      {vista?.que === 'agente' && tarea && (
        <ElegirAgente elegido={tarea.departamento} alElegir={cambiarYCerrar} />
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
