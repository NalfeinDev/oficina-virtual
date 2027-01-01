import { cn } from 'cn';

import { Ilustracion } from '../../compartido/ilustraciones/Ilustracion';
import { SOMBRA_DE_SILUETA } from '../../compartido/ilustraciones/sombra';
import { useEstaVisible } from '../../compartido/movimiento/useEstaVisible';
import { GESTO } from './gesto';
import { useGestoDeTaparse } from './useGestoDeTaparse';

const VERSIONES = { 240: '1x', 480: '2x' };

interface PropiedadesPersonajeAsomado {
  personaje: string;
  tapado?: string;
  debeTaparse?: boolean;
}

export function PersonajeAsomado({
  personaje,
  tapado,
  debeTaparse = false,
}: PropiedadesPersonajeAsomado) {
  const { gesto, estaTapado, estilo } = useGestoDeTaparse(debeTaparse);
  const estaVisible = useEstaVisible();

  return (
    <div
      aria-hidden
      className="absolute top-0 left-1/2 aspect-square h-[calc(100%/0.92)] -translate-x-1/2 [@container(max-height:4rem)]:hidden"
    >
      <div
        ref={gesto}
        data-gesto
        style={estilo}
        className="size-full origin-[50%_92%] transition-transform motion-reduce:transition-none"
      >
        <div
          data-respiracion
          style={{
            animationDuration: `${GESTO.respiracionEnMs}ms`,
            animationPlayState: estaVisible ? 'running' : 'paused',
          }}
          className="relative isolate size-full origin-[50%_92%] animate-respirar motion-reduce:animate-none"
        >
          <Postura imagen={personaje} seVe={!estaTapado} />
          {tapado && <Postura imagen={tapado} seVe={estaTapado} />}
        </div>
      </div>
    </div>
  );
}

interface PropiedadesPostura {
  imagen: string;
  seVe: boolean;
}

function Postura({ imagen, seVe }: PropiedadesPostura) {
  const fundido = `${GESTO.fundidoEnMs}ms`;

  return (
    <Ilustracion
      ruta={`entrada/${imagen}`}
      alt=""
      versiones={VERSIONES}
      decoding="sync"
      style={
        seVe
          ? { transitionDuration: fundido, transitionDelay: '0ms' }
          : { transitionDuration: '0ms', transitionDelay: fundido }
      }
      className={cn(
        'absolute inset-0 size-full transition-opacity ease-linear motion-reduce:transition-none',
        SOMBRA_DE_SILUETA,
        seVe ? 'z-10' : 'opacity-0',
      )}
    />
  );
}
