import { type KeyboardEvent, type ReactNode, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { cn } from 'cn';

import { SOBRE_LA_OFICINA } from './cristal';
import { FondoDeLaOficina } from './FondoDeLaOficina';

interface PropiedadesCapaSobreLaOficina {
  tituladaPor: string;
  children: ReactNode;
}

export function CapaSobreLaOficina({ tituladaPor, children }: PropiedadesCapaSobreLaOficina) {
  const capa = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialogo = capa.current;
    dialogo?.showModal();
    return () => dialogo?.close();
  }, []);

  return createPortal(
    <dialog
      ref={capa}
      aria-labelledby={tituladaPor}
      onKeyDown={guardarseLasTeclas}
      onKeyUp={(evento) => evento.stopPropagation()}
      onClose={({ currentTarget }) => {
        if (!currentTarget.open) currentTarget.showModal();
      }}
      className={cn(SOBRE_LA_OFICINA, 'fixed inset-0 m-0 size-full max-h-none max-w-none')}
    >
      <FondoDeLaOficina />
      {children}
    </dialog>,
    document.body,
  );
}

function guardarseLasTeclas(evento: KeyboardEvent): void {
  evento.stopPropagation();
  if (evento.key === 'Escape') evento.preventDefault();
}
