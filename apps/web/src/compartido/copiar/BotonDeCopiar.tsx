import { Copy } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '../interfaz/button';
import { AVISOS_AL_COPIAR } from './avisos-al-copiar';
import { useCopiar } from './useCopiar';

interface PropiedadesBotonDeCopiar {
  texto: string;
  etiqueta: ReactNode;
}

export function BotonDeCopiar({ texto, etiqueta }: PropiedadesBotonDeCopiar) {
  const { resultado, copiar } = useCopiar(texto);

  return (
    <div className="flex flex-wrap items-center gap-x-1">
      <Button variant="suave" onClick={copiar}>
        <Copy aria-hidden className="size-4" />
        {etiqueta}
      </Button>
      <output className="text-base font-bold">{AVISOS_AL_COPIAR[resultado]}</output>
    </div>
  );
}
