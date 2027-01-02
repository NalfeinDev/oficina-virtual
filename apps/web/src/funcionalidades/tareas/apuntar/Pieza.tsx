import { cn } from 'cn';
import type { ReactNode } from 'react';

import { Button } from '../../../compartido/interfaz/button';

interface PropiedadesPieza {
  nombre: string;
  icono: ReactNode;
  valor: string | undefined;
  siFalta?: string;
  estaAbierta: boolean;
  alPulsar: () => void;
}

export function Pieza({ nombre, icono, valor, siFalta, estaAbierta, alPulsar }: PropiedadesPieza) {
  return (
    <Button
      variant="suave"
      size="enCampo"
      aria-expanded={estaAbierta}
      aria-label={`${nombre}: ${valor ?? siFalta}`}
      className="justify-start gap-1 border border-borde-campo px-1 font-medium aria-expanded:border-principal aria-expanded:bg-principal-suave"
      onClick={alPulsar}
    >
      <span className="grid size-8 shrink-0 place-items-center">{icono}</span>
      <span className={cn('truncate', valor ? 'text-tinta' : 'text-tinta-suave')}>
        {valor ?? siFalta}
      </span>
    </Button>
  );
}
