import { cn } from 'cn';

const FORMAS = { raya: 'rounded-minimo', circulo: 'rounded-full', tarjeta: 'rounded-base' };

interface PropiedadesHueco {
  forma?: keyof typeof FORMAS;
  className: string;
}

export function Hueco({ forma = 'raya', className }: PropiedadesHueco) {
  return (
    <span
      className={cn('block bg-tinta/10 motion-safe:animate-brillar', FORMAS[forma], className)}
    />
  );
}
