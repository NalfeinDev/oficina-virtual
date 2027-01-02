import type { Ref } from 'react';

import { MarcoDelCampo } from '../../../compartido/formularios/MarcoDelCampo';

const LARGO_MAXIMO = 200;

interface PropiedadesLineaDeApuntar {
  ref: Ref<HTMLInputElement>;
  etiqueta: string;
  ejemplo: string;
  value: string;
  faltaElTexto: boolean;
  onClick?: () => void;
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
          data-slot="linea-de-apuntar"
          placeholder={ejemplo}
          maxLength={LARGO_MAXIMO}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          className="-my-4 h-14 w-full min-w-0 bg-transparent text-lg outline-none placeholder:text-ejemplo"
          onChange={({ target }) => alEscribir(target.value)}
        />
      )}
    />
  );
}
