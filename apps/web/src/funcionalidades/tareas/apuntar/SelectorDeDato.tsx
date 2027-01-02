import { ArrowLeft } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { Button } from '../../../compartido/interfaz/button';
import type { Correcciones } from '../datos/corregir';
import { ElegirHoras } from '../horas/ElegirHoras';
import { ElegirRepeticion } from '../repetir/ElegirRepeticion';
import type { TareaNueva } from '../tarea';
import { ElegirAgente } from './ElegirAgente';
import { ElegirDia } from './ElegirDia';

const TITULOS = {
  Con: '¿Con quién?',
  Día: '¿Qué día?',
  Hora: '¿A qué hora?',
  Repetir: '¿Se repite?',
} as const;

export type DatoQueSeCorrige = keyof typeof TITULOS;

interface PropiedadesSelectorDeDato {
  dato: DatoQueSeCorrige;
  nueva: TareaNueva;
  hoy: string;
  alCorregir: (cambio: Correcciones) => void;
  alVolver: () => void;
}

export function SelectorDeDato({
  dato,
  nueva,
  hoy,
  alCorregir,
  alVolver,
}: PropiedadesSelectorDeDato) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => caja.current?.focus({ preventScroll: true }), []);
  const corregirYVolver = (cambio: Correcciones) => {
    alCorregir(cambio);
    alVolver();
  };

  return (
    <div
      ref={caja}
      data-slot="selector"
      tabIndex={-1}
      className="flex flex-col gap-2 transition-opacity duration-200 outline-none motion-reduce:transition-none starting:opacity-0"
    >
      <div className="-ml-2 flex items-center">
        <Button
          variant="ligero"
          size="enLista"
          aria-label="Volver a las etiquetas"
          onClick={alVolver}
        >
          <ArrowLeft aria-hidden className="size-5" />
        </Button>
        <h3 className="text-base leading-6 font-bold">{TITULOS[dato]}</h3>
      </div>
      {dato === 'Con' && <ElegirAgente elegido={nueva.departamento} alElegir={corregirYVolver} />}
      {dato === 'Día' && (
        <ElegirDia elegido={nueva.dia} hoy={hoy} alElegir={(dia) => corregirYVolver({ dia })} />
      )}
      {dato === 'Hora' && (
        <ElegirHoras
          hora={nueva.hora}
          duracion={nueva.duracion}
          alElegir={(cambio) => ('hora' in cambio ? corregirYVolver : alCorregir)(cambio)}
        />
      )}
      {dato === 'Repetir' && <ElegirRepeticion actual={nueva} hoy={hoy} alElegir={alCorregir} />}
    </div>
  );
}
