import { Wifi, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useConexion } from './useConexion';

const MS_A_LA_VISTA = 5_000;

export function AvisoDeConexion() {
  const hayConexion = useConexion();
  const [seHaCortado, setSeHaCortado] = useState(false);
  if (!hayConexion && !seHaCortado) setSeHaCortado(true);
  const acabaDeVolver = hayConexion && seHaCortado;

  useEffect(() => {
    if (!acabaDeVolver) return undefined;
    const espera = setTimeout(() => setSeHaCortado(false), MS_A_LA_VISTA);
    return () => clearTimeout(espera);
  }, [acabaDeVolver]);

  const Icono = hayConexion ? Wifi : WifiOff;

  return (
    <output className="pointer-events-none fixed inset-x-margen top-24 z-10 flex justify-center lateral:top-auto lateral:bottom-margen">
      {seHaCortado && (
        <span className="flex min-h-toque items-center gap-2 rounded-base bg-superficie px-6 py-2 text-base font-bold text-tinta shadow-superficie transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
          <Icono aria-hidden className="size-5 shrink-0" />
          {hayConexion ? 'Ya hay conexión.' : 'Sin conexión. Lo que ves sigue aquí.'}
        </span>
      )}
    </output>
  );
}
