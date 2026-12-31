import { Copy } from 'lucide-react';

import { AVISOS_AL_COPIAR } from '../copiar/avisos-al-copiar';
import { useCopiar } from '../copiar/useCopiar';
import { Button } from '../interfaz/button';

export function IdentificadorDeError({ identificador }: { identificador: string }) {
  const { resultado, copiar } = useCopiar(identificador);

  return (
    <div className="text-center text-base text-tinta-suave">
      <p className="flex flex-wrap items-center justify-center gap-x-1">
        Código del error: <code className="break-all select-all">{identificador}</code>
        <Button variant="suave" size="icono" aria-label="Copiar el código" onClick={copiar}>
          <Copy aria-hidden className="size-4" />
        </Button>
      </p>
      <output className="block min-h-6">{AVISOS_AL_COPIAR[resultado]}</output>
    </div>
  );
}
