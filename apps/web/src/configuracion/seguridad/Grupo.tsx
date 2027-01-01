import { cn } from 'cn';
import { type ComponentProps, type ReactNode, type Ref, useId } from 'react';

interface PropiedadesGrupo {
  titulo: string;
  explicacion?: string;
  refDelTitulo?: Ref<HTMLHeadingElement>;
  children: ReactNode;
}

export function Grupo({ titulo, explicacion, refDelTitulo, children }: PropiedadesGrupo) {
  const id = useId();

  return (
    <section aria-labelledby={id} className="flex flex-col gap-2">
      <div className="px-4">
        <h2
          id={id}
          ref={refDelTitulo}
          tabIndex={-1}
          className="text-base font-extrabold outline-none"
        >
          {titulo}
        </h2>
        {explicacion && <p className="text-base leading-6 text-tinta-suave">{explicacion}</p>}
      </div>
      {children}
    </section>
  );
}

export function Filas({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'divide-y divide-tinta/15 overflow-hidden rounded-base bg-superficie empty:hidden dark:bg-campo',
        className,
      )}
      {...props}
    />
  );
}
