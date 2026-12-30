import { Copy } from 'lucide-react';

import { Button } from '../interfaz/button';
import { useCopiar } from './useCopiar';

const AVISOS = {
  sinCopiar: '',
  copiado: 'Copiado',
  noSePuede: 'No se ha podido copiar: selecciónalo a mano.',
};

export function IdentificadorDeError({ identificador }: { identificador: string }) {
  const { resultado, copiar } = useCopiar(identificador);

  return (
    <div className="text-xs text-tinta-suave">
      <p className="flex flex-wrap items-center justify-center gap-x-1">
        Código del error: <code className="break-all select-all">{identificador}</code>
        <Button variant="suave" size="icono" aria-label="Copiar el código" onClick={copiar}>
          <Copy aria-hidden className="size-4" />
        </Button>
      </p>
      <output>{AVISOS[resultado]}</output>
    </div>
  );
}
