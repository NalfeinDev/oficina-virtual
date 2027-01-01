import { ChevronRight, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '../../compartido/interfaz/button';

interface PropiedadesFila {
  icono: LucideIcon;
  titulo: string;
  estado?: string | undefined;
  aviso?: ReactNode;
  abreOtraPantalla?: boolean;
  estaCargando?: boolean;
  alPulsar: () => void;
}

export function Fila({
  icono: Icono,
  titulo,
  estado,
  aviso,
  abreOtraPantalla = false,
  estaCargando = false,
  alPulsar,
}: PropiedadesFila) {
  return (
    <Button variant="fila" size="fila" estaCargando={estaCargando} onClick={alPulsar}>
      {!estaCargando && <Icono aria-hidden className="size-5 shrink-0 text-principal" />}
      <span className="min-w-0 flex-1 leading-6">
        {titulo}
        {aviso && <span className="block">{aviso}</span>}
      </span>
      {estado && <span className="shrink-0 font-normal text-tinta-suave">{estado}</span>}
      {abreOtraPantalla && (
        <ChevronRight aria-hidden className="size-5 shrink-0 text-tinta-suave" />
      )}
    </Button>
  );
}
