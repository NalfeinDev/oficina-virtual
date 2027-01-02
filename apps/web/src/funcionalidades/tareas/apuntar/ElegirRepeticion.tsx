import { type Repeticion, REPETICIONES, TEXTOS_DE_LA_REPETICION } from '../tarea';
import { Opcion, Opciones } from './Opciones';
import type { Correcciones } from '../datos/corregir';

interface PropiedadesElegirRepeticion {
  elegida: Repeticion | undefined;
  alElegir: (cambio: Correcciones) => void;
}

export function ElegirRepeticion({ elegida, alElegir }: PropiedadesElegirRepeticion) {
  return (
    <Opciones etiqueta="Repetir">
      <Opcion estaElegida={!elegida} alPulsar={() => alElegir({ repeticion: undefined })}>
        Una vez
      </Opcion>
      {REPETICIONES.map((repeticion) => (
        <Opcion
          key={repeticion}
          estaElegida={elegida === repeticion}
          alPulsar={() => alElegir({ repeticion })}
        >
          {TEXTOS_DE_LA_REPETICION[repeticion]}
        </Opcion>
      ))}
    </Opciones>
  );
}
