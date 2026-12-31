import { cn } from 'cn';

const PASOS = [1, 2, 3] as const;

export type Paso = (typeof PASOS)[number];

export function NumeroDePaso({ paso }: { paso: Paso }) {
  return (
    <div className="flex items-center gap-3 text-sm text-tinta-suave">
      <span>
        Paso {paso} de {PASOS.length}
      </span>
      <span aria-hidden className="flex gap-1.5">
        {PASOS.map((numero) => (
          <span
            key={numero}
            className={cn(
              'size-2.5 rounded-full border border-tinta-suave',
              numero <= paso && 'bg-tinta-suave',
            )}
          />
        ))}
      </span>
    </div>
  );
}
