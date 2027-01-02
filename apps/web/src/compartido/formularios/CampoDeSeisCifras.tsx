import { cn } from 'cn';
import type { ChangeEvent, Ref, SyntheticEvent } from 'react';

import { MarcoDelCampo, type TextosDelCampo } from './MarcoDelCampo';

const CASILLAS = [0, 1, 2, 3, 4, 5] as const;
const LO_QUE_NO_ES_CIFRA = /[^0-9]/g;

interface PropiedadesCampoDeSeisCifras extends TextosDelCampo {
  ref: Ref<HTMLInputElement>;
  name: string;
  valor: string;
  alCambiar: (valor: string) => void;
  alPerderElFoco: () => void;
  alCompletar?: (() => void) | undefined;
  estaComprobando: boolean;
  haFallado: boolean;
}

export function CampoDeSeisCifras({
  ref,
  name,
  valor,
  alCambiar,
  alPerderElFoco,
  alCompletar,
  estaComprobando,
  haFallado,
  ...textos
}: PropiedadesCampoDeSeisCifras) {
  const actual = Math.min(valor.length, CASILLAS.length - 1);

  function apuntar({ target }: ChangeEvent<HTMLInputElement>) {
    const cifras = target.value.replaceAll(LO_QUE_NO_ES_CIFRA, '').slice(0, CASILLAS.length);
    if (cifras === valor) return;
    alCambiar(cifras);
    if (cifras.length === CASILLAS.length) alCompletar?.();
  }

  return (
    <MarcoDelCampo
      {...textos}
      renderCampo={(enlaces) => (
        <div
          data-agitado={haFallado || undefined}
          className="group relative flex h-16 gap-2 data-agitado:animate-agitar motion-reduce:data-agitado:animate-none"
        >
          <input
            {...enlaces}
            ref={ref}
            name={name}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={valor}
            readOnly={estaComprobando}
            onChange={apuntar}
            onBlur={alPerderElFoco}
            onSelect={llevarElCursorAlFinal}
            className="absolute inset-0 size-full md:scroll-mb-40 bg-transparent text-lg text-transparent caret-transparent outline-none selection:bg-transparent selection:text-transparent autofill:bg-clip-text autofill:filter-none autofill:[-webkit-text-fill-color:transparent]"
          />
          {CASILLAS.map((casilla) => (
            <span
              key={casilla}
              aria-hidden
              data-casilla
              data-actual={casilla === actual || undefined}
              className={cn(
                'pointer-events-none relative flex min-w-0 flex-1 items-center justify-center rounded-pequenio border border-borde-campo bg-campo text-3xl font-bold tabular-nums outline-principal transition-colors nth-4:mr-2 motion-reduce:transition-none',
                'group-focus-within:data-actual:border-principal group-focus-within:data-actual:outline-3 group-focus-within:data-actual:-outline-offset-3 md:group-focus-within:data-actual:outline-offset-0',
                'group-has-aria-invalid:border-peligro group-has-aria-invalid:inset-ring group-has-aria-invalid:inset-ring-peligro',
                estaComprobando && 'animate-pulse bg-apagado motion-reduce:animate-none',
              )}
            >
              {valor[casilla] ?? (
                <span className="hidden h-7 w-0.5 animate-cursor rounded-full bg-principal group-focus-within:in-data-actual:block motion-reduce:animate-none" />
              )}
            </span>
          ))}
        </div>
      )}
    />
  );
}

function llevarElCursorAlFinal({ currentTarget }: SyntheticEvent<HTMLInputElement>) {
  const { selectionStart, selectionEnd, value } = currentTarget;
  if (selectionStart === selectionEnd && selectionEnd !== value.length) {
    currentTarget.setSelectionRange(value.length, value.length);
  }
}
