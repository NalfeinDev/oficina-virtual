import { cn } from 'cn';

const PASOS = [1, 2, 3] as const;

export type Paso = (typeof PASOS)[number];

export function NumeroDePaso({ paso }: { paso: Paso }) {
  return (
    <div className="mb-2 flex flex-col gap-2 text-base font-bold text-principal">
      <span aria-hidden className="flex gap-2">
        {PASOS.map((numero) => (
          <span
            key={numero}
            className={cn('h-2 grow rounded-full bg-apagado', numero <= paso && 'bg-principal')}
          />
        ))}
      </span>
      <span>
        Paso {paso} de {PASOS.length}
      </span>
    </div>
  );
}
