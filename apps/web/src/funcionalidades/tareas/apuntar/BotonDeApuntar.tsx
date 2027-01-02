import { cn } from 'cn';
import { Plus } from 'lucide-react';
import type { Ref } from 'react';

import { Button } from '../../../compartido/interfaz/button';

interface PropiedadesBotonDeApuntar {
  ref?: Ref<HTMLButtonElement>;
  className?: string;
  alPulsar: () => void;
}

export function BotonDeApuntar({ ref, className, alPulsar }: PropiedadesBotonDeApuntar) {
  return (
    <Button
      ref={ref}
      size="icono"
      aria-label="Apuntar"
      aria-keyshortcuts="n"
      title="Apuntar (N)"
      className={cn('w-control shadow-superficie', className)}
      onClick={alPulsar}
    >
      <Plus aria-hidden className="size-5" />
    </Button>
  );
}
