import { cn } from 'cn';
import { useEffect, useEffectEvent, useState } from 'react';

import { Button } from '../../../compartido/interfaz/button';

export const MS_DEL_AVISO = 8000;

interface PropiedadesAvisoDeMover {
  aviso: string | undefined;
  sitio?: string;
  alDeshacer: () => void;
  alAcabar: () => void;
}

export function AvisoDeMover({
  aviso,
  sitio = 'fixed inset-x-margen bottom-margen z-50 mx-auto',
  alDeshacer,
  alAcabar,
}: PropiedadesAvisoDeMover) {
  const [loEstaMirando, setLoEstaMirando] = useState(false);
  const acabar = useEffectEvent(alAcabar);
  const seVaSolo = aviso !== undefined && !loEstaMirando;

  useEffect(() => {
    if (!seVaSolo) return undefined;
    const espera = setTimeout(() => acabar(), MS_DEL_AVISO);
    return () => clearTimeout(espera);
  }, [seVaSolo]);

  return (
    <div
      className={cn(
        'flex max-w-max items-center rounded-base bg-tinta pl-4 text-base text-superficie shadow-superficie not-has-[button]:sr-only',
        sitio,
      )}
      onPointerEnter={() => setLoEstaMirando(true)}
      onPointerLeave={() => setLoEstaMirando(false)}
      onFocus={() => setLoEstaMirando(true)}
      onBlur={() => setLoEstaMirando(false)}
    >
      <output className="min-w-0 py-2 leading-6">{aviso}</output>
      {aviso && (
        <Button
          variant="ligero"
          size="accion"
          className="rounded-base text-superficie underline outline-superficie hover:bg-transparent active:text-superficie"
          onClick={() => {
            setLoEstaMirando(false);
            alDeshacer();
          }}
        >
          Deshacer
        </Button>
      )}
    </div>
  );
}
