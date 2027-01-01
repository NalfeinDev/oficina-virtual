import { cn } from 'cn';
import { type ReactNode, type Ref, useId } from 'react';

interface PropiedadesGrupo {
  titulo: string;
  descripcion?: string;
  refDelTitulo?: Ref<HTMLHeadingElement>;
  children: ReactNode;
}

export function Grupo({ titulo, descripcion, refDelTitulo, children }: PropiedadesGrupo) {
  const id = useId();

  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <div className={cn('flex flex-col gap-1 px-4', descripcion && 'pb-1')}>
        <h2
          id={id}
          ref={refDelTitulo}
          tabIndex={-1}
          className="text-lg leading-6 font-extrabold outline-none"
        >
          {titulo}
        </h2>
        {descripcion && <p className="-mr-4 text-sm text-tinta-suave">{descripcion}</p>}
      </div>
      {children}
    </section>
  );
}
