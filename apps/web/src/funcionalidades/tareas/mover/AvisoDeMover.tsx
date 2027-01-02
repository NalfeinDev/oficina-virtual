import { use, useEffect, useEffectEvent, useState } from 'react';

import { redactarAlDia } from '../../../compartido/fechas/redactar-dia';
import { Button } from '../../../compartido/interfaz/button';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarTarea } from '../contar-tarea';
import type { Destino } from './SoloEstaOTodas';

export const MS_DEL_AVISO = 8000;

interface PropiedadesAvisoDeMover {
  movida: Destino | undefined;
  hoy: string;
  alDeshacer: () => void;
  alAcabar: () => void;
}

export function AvisoDeMover({ movida, hoy, alDeshacer, alAcabar }: PropiedadesAvisoDeMover) {
  const { departamento } = use(ContextoDelPanel);
  const [loEstaMirando, setLoEstaMirando] = useState(false);
  const acabar = useEffectEvent(alAcabar);
  const seVaSolo = movida !== undefined && !loEstaMirando;

  useEffect(() => {
    if (!seVaSolo) return undefined;
    const espera = setTimeout(() => acabar(), MS_DEL_AVISO);
    return () => clearTimeout(espera);
  }, [seVaSolo]);

  return (
    <div
      className="fixed right-20 bottom-margen left-margen z-50 mx-auto flex max-w-max items-center rounded-base bg-tinta pl-4 text-base text-superficie shadow-superficie not-has-[button]:sr-only lateral:right-margen"
      onPointerEnter={() => setLoEstaMirando(true)}
      onPointerLeave={() => setLoEstaMirando(false)}
      onFocus={() => setLoEstaMirando(true)}
      onBlur={() => setLoEstaMirando(false)}
    >
      <output className="min-w-0 py-2 leading-6">
        {movida && `${nombrarTarea(movida.tarea, departamento)}, ${redactarAlDia(movida.dia, hoy)}`}
      </output>
      {movida && (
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
