import { type ReactNode, useId } from 'react';

export function Bloque({ titulo, children }: { titulo: string; children: ReactNode }) {
  const id = useId();

  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <h2 id={id} className="text-lg leading-6 font-extrabold">
        {titulo}
      </h2>
      {children}
    </section>
  );
}
