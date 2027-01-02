import type { ComponentProps } from 'react';

import { Fila } from '../../compartido/filas/Fila';
import { AvisoEnLaFila } from '../AvisoEnLaFila';
import { redactarFallo } from '../redactar-fallo';
import type { Cambio } from './direcciones';
import { useIrAlCambio } from './useIrAlCambio';

interface PropiedadesFilaDeCambio extends Omit<
  ComponentProps<typeof Fila>,
  'estaCargando' | 'alPulsar'
> {
  cambio: Cambio;
}

export function FilaDeCambio({ cambio, ...fila }: PropiedadesFilaDeCambio) {
  const { mutate, isPending, error } = useIrAlCambio(cambio);

  return (
    <div>
      <Fila {...fila} estaCargando={isPending} alPulsar={() => mutate()} />
      <AvisoEnLaFila mensaje={redactarFallo(error)} />
    </div>
  );
}
