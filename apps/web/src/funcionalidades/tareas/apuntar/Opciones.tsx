import { cn } from 'cn';
import type { ReactNode } from 'react';

import { Button } from '../../../compartido/interfaz/button';

interface PropiedadesOpciones {
  etiqueta: string;
  className?: string;
  children: ReactNode;
}

export function Opciones({ etiqueta, className, children }: PropiedadesOpciones) {
  return (
    <fieldset aria-label={etiqueta} className={cn('flex flex-wrap gap-2', className)}>
      {children}
    </fieldset>
  );
}

interface PropiedadesOpcion {
  estaElegida: boolean;
  className?: string;
  alPulsar: () => void;
  children: ReactNode;
}

export function Opcion({ estaElegida, className, alPulsar, children }: PropiedadesOpcion) {
  return (
    <Button
      variant="contorno"
      size="opcion"
      aria-pressed={estaElegida}
      className={className}
      onClick={alPulsar}
    >
      {children}
    </Button>
  );
}
