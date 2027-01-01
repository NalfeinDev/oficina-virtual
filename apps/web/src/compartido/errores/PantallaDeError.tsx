import { Escena } from '../ilustraciones/Escena';
import { ContenidoDeError, type DetallesDelError } from './ContenidoDeError';
import { FALLOS } from './fallos';

export function PantallaDeError(detalles: DetallesDelError) {
  return (
    <div role="alert" className="flex flex-col gap-4 p-6 text-tinta">
      <div className="h-[min(15rem,24dvh)] shrink-0 has-data-sin-ilustracion:sr-only max-lateral:h-16">
        <Escena nombre={FALLOS[detalles.fallo].escena} />
      </div>
      <ContenidoDeError {...detalles} renderExplicacion={(explicacion) => <h2>{explicacion}</h2>} />
    </div>
  );
}
