import { Check } from 'lucide-react';
import type { ComponentProps } from 'react';

export function CuadroDeMarcar(propiedades: Omit<ComponentProps<'input'>, 'type'>) {
  return (
    <span className="relative flex size-6 shrink-0">
      <input
        type="checkbox"
        className="peer size-full cursor-pointer appearance-none rounded-minimo border-2 border-borde-campo bg-campo outline-principal transition-colors checked:border-principal checked:bg-principal focus-visible:outline-3 focus-visible:outline-offset-2 motion-reduce:transition-none"
        {...propiedades}
      />
      <Check
        aria-hidden
        className="pointer-events-none absolute inset-0 m-auto hidden size-4 text-superficie peer-checked:block"
      />
    </span>
  );
}
