import { use } from 'react';

import { ElegirDia } from '../apuntar/ElegirDia';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarTarea } from '../contar-tarea';
import type { Correcciones } from '../datos/corregir';
import type { Tarea } from '../tarea';

interface PropiedadesCambiarDia {
  tarea: Tarea;
  alElegirDia: (dia: string | undefined) => void;
  alElegirHoras: (cambio: Correcciones) => void;
}

export function CambiarDia({ tarea, alElegirDia, alElegirHoras }: PropiedadesCambiarDia) {
  const { departamento, hoy } = use(ContextoDelPanel);

  return (
    <>
      <div className="flex flex-col gap-1">
        <h2 className="text-xl leading-6 font-extrabold">Cambiar día</h2>
        <p className="leading-6 wrap-anywhere text-tinta-suave">
          {nombrarTarea(tarea, departamento)}
        </p>
      </div>
      <ElegirDia actual={tarea} hoy={hoy} alElegirDia={alElegirDia} alElegirHoras={alElegirHoras} />
    </>
  );
}
