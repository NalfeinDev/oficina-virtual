import type { Correcciones } from '../datos/corregir';
import { ElegirHoras } from '../horas/ElegirHoras';
import type { TareaNueva } from '../tarea';
import { ElegirAgente } from './ElegirAgente';
import { ElegirDia } from './ElegirDia';
import { ElegirRepeticion } from './ElegirRepeticion';

export type DatoQueSeCorrige = 'Con' | 'Día' | 'Hora' | 'Repetir';

interface PropiedadesCorregirDato {
  dato: DatoQueSeCorrige;
  nueva: TareaNueva;
  hoy: string;
  alCorregir: (cambio: Correcciones) => void;
  alTerminar: () => void;
}

export function CorregirDato({
  dato,
  nueva,
  hoy,
  alCorregir,
  alTerminar,
}: PropiedadesCorregirDato) {
  const corregirYTerminar = (cambio: Correcciones) => {
    alCorregir(cambio);
    alTerminar();
  };

  switch (dato) {
    case 'Con':
      return <ElegirAgente elegido={nueva.departamento} alElegir={corregirYTerminar} />;
    case 'Día':
      return (
        <ElegirDia
          actual={nueva}
          hoy={hoy}
          alElegirDia={(dia) => corregirYTerminar({ dia })}
          alElegirHoras={alCorregir}
        />
      );
    case 'Hora':
      return <ElegirHoras hora={nueva.hora} duracion={nueva.duracion} alElegir={alCorregir} />;
    case 'Repetir':
      return <ElegirRepeticion elegida={nueva.repeticion} alElegir={corregirYTerminar} />;
  }
}
