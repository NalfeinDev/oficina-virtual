import type { ComponentProps } from 'react';

import { Campo } from '../../../compartido/formularios/Campo';

const LARGO_MAXIMO = 200;

interface PropiedadesCampoDeApuntar extends ComponentProps<typeof Campo> {
  faltaElTexto: boolean;
  alEscribir: (frase: string) => void;
}

export function CampoDeApuntar({
  faltaElTexto,
  alEscribir,
  ...propiedades
}: PropiedadesCampoDeApuntar) {
  return (
    <Campo
      etiquetaOculta
      className="placeholder:text-tinta-suave"
      maxLength={LARGO_MAXIMO}
      autoComplete="off"
      spellCheck={false}
      enterKeyHint="done"
      error={faltaElTexto ? 'Falta decir qué hay que hacer.' : undefined}
      onChange={({ target }) => alEscribir(target.value)}
      {...propiedades}
    />
  );
}
