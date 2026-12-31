import { CircleAlert } from 'lucide-react';

interface PropiedadesMensajeDelCampo {
  id: string;
  mensaje: string | undefined;
}

export function MensajeDelCampo({ id, mensaje }: PropiedadesMensajeDelCampo) {
  return (
    <div className="min-h-mensaje in-data-con-aviso:min-h-0">
      {mensaje && (
        <p id={id} className="flex gap-2 pt-1 text-base leading-6 font-bold">
          <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
          {mensaje}
        </p>
      )}
    </div>
  );
}
