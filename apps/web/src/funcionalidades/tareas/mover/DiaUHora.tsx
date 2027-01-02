import { useState } from 'react';

import { ElegirDia } from '../apuntar/ElegirDia';
import type { Correcciones } from '../datos/corregir';
import { ElegirHoras } from '../horas/ElegirHoras';
import { Segmentos } from '../repetir/Segmentos';
import type { Tarea } from '../tarea';

const PESTANIAS = [
  ['dia', 'Día'],
  ['hora', 'Hora'],
] as const;

interface PropiedadesDiaUHora {
  tarea: Tarea;
  hoy: string;
  alElegirDia: (dia: string | undefined) => void;
  alElegirHoras: (cambio: Correcciones) => void;
}

export function DiaUHora({ tarea, hoy, alElegirDia, alElegirHoras }: PropiedadesDiaUHora) {
  const [cual, setCual] = useState<'dia' | 'hora'>('dia');

  return (
    <>
      <Segmentos etiqueta="Qué cambiar" opciones={PESTANIAS} elegida={cual} alElegir={setCual} />
      {cual === 'dia' ? (
        <ElegirDia elegido={tarea.dia} hoy={hoy} alElegir={alElegirDia} />
      ) : (
        <ElegirHoras hora={tarea.hora} duracion={tarea.duracion} alElegir={alElegirHoras} />
      )}
    </>
  );
}
