import { Check } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

import { type Cambio, CAMBIOS } from './direcciones';

const LO_QUE_HA_PASADO = {
  contrasena:
    'Contraseña cambiada. Se han cerrado las demás sesiones, y la próxima vez que entres te pediré también el código.',
  movil:
    'Móvil cambiado. Borra la oficina del antiguo: sus códigos ya no valen. Se han cerrado las demás sesiones.',
  codigos: 'Ya tienes códigos nuevos. Los de antes no valen.',
} satisfies Record<Cambio, string>;

export function CambioHecho() {
  const { state } = useLocation();
  return esUnCambio(state) && <Aviso>{LO_QUE_HA_PASADO[state]}</Aviso>;
}

function Aviso({ children }: { children: string }) {
  const aviso = useRef<HTMLParagraphElement>(null);
  useEffect(() => aviso.current?.focus(), []);

  return (
    <p
      ref={aviso}
      tabIndex={-1}
      className="flex gap-2 px-4 text-base leading-6 font-bold outline-none"
    >
      <Check aria-hidden className="h-lh w-5 shrink-0 text-confirmado" />
      {children}
    </p>
  );
}

function esUnCambio(estado: unknown): estado is Cambio {
  return typeof estado === 'string' && Object.hasOwn(CAMBIOS, estado);
}
