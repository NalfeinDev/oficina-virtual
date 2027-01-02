import { cn } from 'cn';
import { Check } from 'lucide-react';
import type { ComponentProps } from 'react';

interface PropiedadesCuadroDeMarcar extends Omit<ComponentProps<'input'>, 'type'> {
  esRedondo?: boolean;
}

export function CuadroDeMarcar({ esRedondo = false, ...propiedades }: PropiedadesCuadroDeMarcar) {
  return (
    <span className="relative flex size-6 shrink-0">
      <input
        type="checkbox"
        className={cn(
          'peer size-full cursor-pointer appearance-none border-2 border-borde-campo bg-campo outline-principal transition-colors checked:border-principal checked:bg-principal focus-visible:outline-3 focus-visible:outline-offset-2 motion-reduce:transition-none',
          esRedondo ? 'rounded-full' : 'rounded-minimo',
        )}
        {...propiedades}
      />
      <Check
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 m-auto hidden size-4 text-borde-campo peer-checked:block peer-checked:text-superficie',
          esRedondo && 'peer-hover:block',
        )}
      />
    </span>
  );
}
