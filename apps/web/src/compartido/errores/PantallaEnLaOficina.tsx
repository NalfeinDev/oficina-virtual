import { TarjetaConPersonaje } from '../composicion/TarjetaConPersonaje';
import { Escena } from '../ilustraciones/Escena';
import { ContenidoDeError } from './ContenidoDeError';
import { type Fallo, FALLOS } from './fallos';

interface PropiedadesPantallaEnLaOficina {
  fallo: Fallo;
  alPulsar: () => void;
}

export function PantallaEnLaOficina({ fallo, alPulsar }: PropiedadesPantallaEnLaOficina) {
  return (
    <div role="alert" className="h-full text-tinta">
      <TarjetaConPersonaje personaje={<Escena nombre={FALLOS[fallo].escena} />} className="h-full">
        <ContenidoDeError
          fallo={fallo}
          alPulsar={alPulsar}
          renderExplicacion={(explicacion) => <h2>{explicacion}</h2>}
        />
      </TarjetaConPersonaje>
    </div>
  );
}
