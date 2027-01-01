import { CircleAlert } from 'lucide-react';

import { Desplegado } from '../movimiento/Desplegado';

export function AvisoDelFormulario({ mensaje }: { mensaje: string | undefined }) {
  if (!mensaje) return null;

  return (
    <Desplegado>
      <p role="alert" className="flex gap-2 pt-2 text-base leading-6 font-bold">
        <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
        {mensaje}
      </p>
    </Desplegado>
  );
}
