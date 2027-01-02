import type { LucideIcon } from 'lucide-react';

import { Button } from '../interfaz/button';
import { type PropiedadesTextoDeFila, TextoDeFila } from './TextoDeFila';

interface PropiedadesFila extends PropiedadesTextoDeFila {
  icono: LucideIcon;
  accion: string;
  estaCargando?: boolean;
  alPulsar: () => void;
}

export function Fila({
  icono: Icono,
  accion,
  estaCargando = false,
  alPulsar,
  ...texto
}: PropiedadesFila) {
  return (
    <Button variant="fila" size="fila" estaCargando={estaCargando} onClick={alPulsar}>
      {!estaCargando && <Icono aria-hidden className="size-5 shrink-0 text-principal" />}
      <TextoDeFila {...texto} />
      <span className="shrink-0">{accion}</span>
    </Button>
  );
}
