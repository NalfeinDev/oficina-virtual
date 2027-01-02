import { type KeyboardEvent, type ReactNode, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { cn } from 'cn';

import { SOBRE_LA_OFICINA } from './cristal';
import { FondoDeLaOficina } from './FondoDeLaOficina';

interface PropiedadesCapaSobreLaOficina {
  tituladaPor: string;
  alCancelar?: () => void;
  children: ReactNode;
}

export function CapaSobreLaOficina({
  tituladaPor,
  alCancelar,
  children,
}: PropiedadesCapaSobreLaOficina) {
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
      onKeyDown={(evento) => {
        guardarseLasTeclas(evento);
        if (evento.key === 'Escape') alCancelar?.();
      }}
      onKeyUp={(evento) => evento.stopPropagation()}
      onCancel={(evento) => {
        evento.preventDefault();
        alCancelar?.();
      }}
      onClose={({ currentTarget }) => {
        if (!currentTarget.open) currentTarget.showModal();
        alCancelar?.();
      }}
      className={cn(
        SOBRE_LA_OFICINA,
        'fixed inset-0 m-0 size-full max-h-none max-w-none overflow-y-auto',
      )}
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
