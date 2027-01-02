import type { ComponentProps } from 'react';

import { MarcoDelCampo } from '../../../compartido/formularios/MarcoDelCampo';

const LARGO_MAXIMO = 200;

interface PropiedadesLineaDeApuntar extends Pick<
  ComponentProps<'input'>,
  'ref' | 'value' | 'className'
> {
  etiqueta: string;
  ejemplo: string;
  faltaElTexto: boolean;
  alEscribir: (frase: string) => void;
}

export function LineaDeApuntar({
  etiqueta,
  ejemplo,
  faltaElTexto,
  alEscribir,
  ...campo
}: PropiedadesLineaDeApuntar) {
  return (
    <MarcoDelCampo
      etiqueta={etiqueta}
      etiquetaOculta
      error={faltaElTexto ? 'Falta decir qué hay que hacer.' : undefined}
      renderCampo={(enlaces) => (
        <input
          {...enlaces}
          {...campo}
          data-foco-inicial
          placeholder={`Por ejemplo: ${ejemplo}`}
          maxLength={LARGO_MAXIMO}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          className="min-h-toque w-full bg-transparent text-xl outline-none placeholder:text-lg placeholder:text-tinta-suave"
          onChange={({ target }) => alEscribir(target.value)}
        />
      )}
    />
  );
}
