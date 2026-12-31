import { CircleAlert } from 'lucide-react';

interface PropiedadesMensajeDelCampo {
  id: string;
  mensaje: string | undefined;
}

export function MensajeDelCampo({ id, mensaje }: PropiedadesMensajeDelCampo) {
  if (!mensaje) return null;

  return (
    <p id={id} className="flex gap-1.5 text-sm leading-5 font-bold">
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {mensaje}
    </p>
  );
}
