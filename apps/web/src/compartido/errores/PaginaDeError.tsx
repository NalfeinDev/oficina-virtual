import { SobreLaOficina } from '../composicion/SobreLaOficina';
import { TarjetaConPersonaje } from '../composicion/TarjetaConPersonaje';
import { Escena } from '../ilustraciones/Escena';
import { ContenidoDeError, type DetallesDelError } from './ContenidoDeError';
import { FALLOS } from './fallos';
import { TituloConFoco } from './TituloConFoco';

export function PaginaDeError(detalles: DetallesDelError) {
  return (
    <SobreLaOficina>
      <TarjetaConPersonaje
        esDeCristal
        personaje={<Escena nombre={FALLOS[detalles.fallo].escena} />}
        className="h-dvh p-margen lateral:py-10 bajo:py-margen"
      >
        <ContenidoDeError
          {...detalles}
          renderExplicacion={(explicacion) => <TituloConFoco>{explicacion}</TituloConFoco>}
        />
      </TarjetaConPersonaje>
    </SobreLaOficina>
  );
}
