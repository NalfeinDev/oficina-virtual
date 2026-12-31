import { CircleAlert } from 'lucide-react';

export function AvisoDelFormulario({ mensaje }: { mensaje: string | undefined }) {
  if (!mensaje) return null;

  return (
    <p role="alert" className="flex gap-2 rounded-control bg-fondo p-3 text-sm leading-5 font-bold">
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {mensaje}
    </p>
  );
}
