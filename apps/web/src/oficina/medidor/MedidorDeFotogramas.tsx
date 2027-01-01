import { useRef } from 'react';

import { useMedidorDeFotogramas } from './useMedidorDeFotogramas';

export function MedidorDeFotogramas() {
  const texto = useRef<HTMLOutputElement>(null);

  useMedidorDeFotogramas(texto);

  return (
    <output
      ref={texto}
      aria-label="Rendimiento"
      aria-live="off"
      className="pointer-events-none absolute right-4 bottom-4 rounded-minimo bg-tinta px-4 py-2 font-mono text-xs text-superficie"
    >
      Mueve la cámara para medir
    </output>
  );
}
