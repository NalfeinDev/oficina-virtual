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
    <Button variant="contorno" size="opcion" aria-pressed={estaElegida} onClick={alPulsar}>
      {children}
    </Button>
  );
}
