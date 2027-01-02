import { use } from 'react';

import { Globo } from '../../../compartido/interfaz/globo';
import { ElegirAgente } from '../apuntar/ElegirAgente';
import { ElegirDia } from '../apuntar/ElegirDia';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarTarea } from '../contar-tarea';
import type { Correcciones } from '../datos/corregir';
import { buscarTarea } from '../datos/repetidas';
import { ElegirHoras } from '../horas/ElegirHoras';
import { ElegirRepeticion } from '../repetir/ElegirRepeticion';
import type { Tarea } from '../tarea';
import { useTareas } from '../tareas.consultas';
import type { Dato } from './ContextoDeMover';
import { DiaUHora } from './DiaUHora';

const TITULOS = {
  cuando: 'Cambiar día u hora',
  dia: '¿Qué día?',
  hora: '¿A qué hora?',
  repetir: '¿Se repite?',
  agente: '¿Con quién?',
} as const satisfies Record<Dato, string>;

export interface Vista {
  que: Dato;
  id: string;
}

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
  const { departamento, hoy } = use(ContextoDelPanel);
  const tarea = buscarTarea(useTareas(), vista?.id ?? '');
  const que = vista?.que ?? 'cuando';
  const cambiar = (cambio: Correcciones) => tarea && alCambiar(tarea, cambio);
  const cambiarYCerrar = (cambio: Correcciones) => {
    alCerrar();
    cambiar(cambio);
  };
  const cambiarLaHora = (cambio: Correcciones) =>
    ('hora' in cambio ? cambiarYCerrar : cambiar)(cambio);

  return (
    <Globo
      etiqueta={TITULOS[que]}
      estaAbierto={tarea !== undefined}
      origen={origen}
      alCerrar={alCerrar}
      devolverElFoco={devolverElFoco}
    >
      {tarea && (
        <h2 className="truncate text-lg leading-6 font-extrabold">
          {que === 'cuando' ? nombrarTarea(tarea, departamento) : TITULOS[que]}
        </h2>
      )}
      {tarea && que === 'cuando' && (
        <DiaUHora
          tarea={tarea}
          hoy={hoy}
          alElegirDia={(dia) => alMover(tarea, dia)}
          alElegirHoras={cambiarLaHora}
        />
      )}
      {tarea && que === 'dia' && (
        <ElegirDia elegido={tarea.dia} hoy={hoy} alElegir={(dia) => alMover(tarea, dia)} />
      )}
      {tarea && que === 'hora' && (
        <ElegirHoras hora={tarea.hora} duracion={tarea.duracion} alElegir={cambiarLaHora} />
      )}
      {tarea && que === 'repetir' && (
        <ElegirRepeticion actual={tarea} hoy={hoy} alElegir={cambiar} />
      )}
      {tarea && que === 'agente' && (
        <ElegirAgente elegido={tarea.departamento} alElegir={cambiarYCerrar} />
      )}
    </Globo>
  );
}
