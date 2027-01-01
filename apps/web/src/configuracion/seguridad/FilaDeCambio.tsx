import type { ComponentProps } from 'react';

import { AvisoDelFormulario } from '../../compartido/formularios/AvisoDelFormulario';
import { redactarFallo } from '../redactar-fallo';
import type { Cambio } from './direcciones';
import { Fila } from './Fila';
import { useIrAlCambio } from './useIrAlCambio';

interface PropiedadesFilaDeCambio extends Pick<
  ComponentProps<typeof Fila>,
  'icono' | 'titulo' | 'estado' | 'aviso'
> {
  cambio: Cambio;
}

export function FilaDeCambio({ cambio, ...fila }: PropiedadesFilaDeCambio) {
  const { mutate, isPending, error } = useIrAlCambio(cambio);

  return (
    <div>
      <Fila {...fila} abreOtraPantalla estaCargando={isPending} alPulsar={() => mutate()} />
      <div className="px-4">
        <AvisoDelFormulario mensaje={redactarFallo(error)} />
      </div>
    </div>
  );
}
