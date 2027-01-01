import { type ReactNode, type Ref, useId } from 'react';

interface PropiedadesBloque {
  titulo: string;
  explicacion: string;
  refDelTitulo?: Ref<HTMLHeadingElement>;
  children: ReactNode;
}

export function Bloque({ titulo, explicacion, refDelTitulo, children }: PropiedadesBloque) {
  const id = useId();

  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <div>
        <h3
          id={id}
          ref={refDelTitulo}
          tabIndex={-1}
          className="text-xl font-extrabold outline-none"
        >
          {titulo}
        </h3>
        <p className="text-base leading-6 text-tinta-suave">{explicacion}</p>
      </div>
      {children}
    </section>
  );
}
