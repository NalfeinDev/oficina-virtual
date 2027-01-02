import { cn } from 'cn';
import type { ComponentProps } from 'react';

const MISMA_CASILLA = 'col-start-1 row-start-1 min-w-0 px-2 py-2 wrap-anywhere whitespace-pre-wrap';

interface PropiedadesTextoQueCrece extends Omit<ComponentProps<'textarea'>, 'value'> {
  value: string;
  esCorta?: boolean;
}

export function TextoQueCrece({
  value,
  esCorta = false,
  className,
  ...campo
}: PropiedadesTextoQueCrece) {
  return (
    <span
      data-texto={`${value} `}
      className={cn(
        '-mx-2 grid rounded-pequenio outline-principal after:invisible after:col-start-1 after:row-start-1 after:min-w-0 after:p-2 after:wrap-anywhere after:whitespace-pre-wrap after:content-[attr(data-texto)] hover:bg-campo-encima has-focus-visible:outline-3',
        esCorta &&
          'my-2 max-h-18 overflow-hidden after:py-0 hover:bg-transparent has-focus-visible:outline-none',
        className,
      )}
    >
      <textarea
        rows={1}
        value={value}
        className={cn(
          MISMA_CASILLA,
          'resize-none bg-transparent outline-none placeholder:text-tinta-suave',
          esCorta ? 'barra-fina max-h-18 overflow-y-auto py-0' : 'overflow-hidden',
        )}
        {...campo}
      />
    </span>
  );
}
