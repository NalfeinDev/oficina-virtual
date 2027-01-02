import type { ReactNode } from 'react';

import { Button } from '../../../compartido/interfaz/button';

export function Opciones({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <fieldset aria-label={etiqueta} className="flex flex-wrap gap-2">
      {children}
    </fieldset>
  );
}

interface PropiedadesOpcion {
  estaElegida: boolean;
  alPulsar: () => void;
  children: ReactNode;
}

export function Opcion({ estaElegida, alPulsar, children }: PropiedadesOpcion) {
  return (
    <Button
      variant="ligero"
      size="accion"
      aria-pressed={estaElegida}
      className="rounded-medio border border-borde-campo aria-pressed:border-principal aria-pressed:bg-principal-suave"
      onClick={alPulsar}
    >
      {children}
    </Button>
  );
}
