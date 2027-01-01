import { nombrar, type Quien } from '../ilustraciones/quien';
import { Retrato } from '../ilustraciones/Retrato';

export function FirmaDeError({ quien }: { quien: Quien }) {
  return (
    <p className="mt-4 flex items-center justify-center gap-2 text-base font-bold bajo:mt-2">
      <Retrato de={quien} tamanio="pequenio" />
      {nombrar(quien)}
    </p>
  );
}
