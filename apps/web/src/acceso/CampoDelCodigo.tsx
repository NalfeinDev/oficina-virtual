import type { ComponentProps } from 'react';

import { Campo } from '../compartido/formularios/Campo';
import { CIFRAS_GRANDES } from './cifras-grandes';

const MEDIOS = {
  movil: {
    etiqueta: 'Código de 6 cifras',
    ayuda: 'Está en tu aplicación de códigos y cambia cada 30 segundos.',
    inputMode: 'numeric',
    autoComplete: 'one-time-code',
    className: CIFRAS_GRANDES,
  },
  recuperacion: {
    etiqueta: 'Código de recuperación',
    ayuda: 'Uno de los diez que guardaste al empezar. Cada uno vale una sola vez.',
    inputMode: 'text',
    autoComplete: 'off',
    className: 'min-h-18 text-2xl font-bold tracking-wider',
  },
} as const;

export type MedioDelCodigo = keyof typeof MEDIOS;

interface PropiedadesCampoDelCodigo extends Pick<
  ComponentProps<'input'>,
  'ref' | 'name' | 'onChange' | 'onBlur'
> {
  medio: MedioDelCodigo;
  error: string | undefined;
}

export function CampoDelCodigo({ medio, ...propiedades }: PropiedadesCampoDelCodigo) {
  return (
    <Campo
      type="text"
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      {...MEDIOS[medio]}
      {...propiedades}
    />
  );
}
