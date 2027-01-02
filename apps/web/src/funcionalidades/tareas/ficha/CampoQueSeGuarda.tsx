import type { ComponentProps } from 'react';
import { useState } from 'react';
import { flushSync } from 'react-dom';

import { TextoQueCrece } from './TextoQueCrece';

interface PropiedadesCampoQueSeGuarda extends Omit<
  ComponentProps<typeof TextoQueCrece>,
  'value' | 'onChange' | 'onBlur'
> {
  valor: string;
  esDeUnaLinea?: boolean;
  sePuedeVaciar?: boolean;
  alGuardar: (nuevo: string) => void;
  alSalir?: () => void;
}

export function CampoQueSeGuarda({
  valor,
  esDeUnaLinea = false,
  sePuedeVaciar = false,
  alGuardar,
  alSalir,
  ...campo
}: PropiedadesCampoQueSeGuarda) {
  const [escrito, setEscrito] = useState(valor);

  return (
    <TextoQueCrece
      {...campo}
      value={escrito}
      onChange={({ target }) =>
        setEscrito(esDeUnaLinea ? target.value.replaceAll('\n', ' ') : target.value)
      }
      onKeyDown={(evento) => {
        if (evento.key === 'Escape') {
          evento.preventDefault();
          evento.stopPropagation();
          flushSync(() => setEscrito(valor));
          salir(evento.currentTarget);
        }
        if (evento.key === 'Enter' && esDeUnaLinea) {
          evento.preventDefault();
          salir(evento.currentTarget);
        }
      }}
      onBlur={() => {
        const nuevo = escrito.trim();
        const vale = nuevo !== '' || sePuedeVaciar;
        setEscrito(valor);
        if (vale && nuevo !== valor) alGuardar(nuevo);
        alSalir?.();
      }}
    />
  );
}

function salir(elemento: HTMLElement) {
  elemento.closest<HTMLElement>('section[tabindex]')?.focus({ preventScroll: true });
}
