import { CircleAlert } from 'lucide-react';

import { Desplegado } from '../movimiento/Desplegado';

interface PropiedadesMensajeDelCampo {
  id: string;
  mensaje: string | undefined;
}

export function MensajeDelCampo({ id, mensaje }: PropiedadesMensajeDelCampo) {
  if (!mensaje) return null;

  return (
    <Desplegado>
      <p id={id} className="flex gap-2 pt-2 text-base leading-6 font-bold">
        <CircleAlert aria-hidden className="h-lh w-5 shrink-0 text-peligro" />
        {mensaje}
      </p>
    </Desplegado>
  );
}
