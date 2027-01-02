import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import type { ReactNode } from 'react';

import { pedirColorSuave } from '../../../compartido/departamentos/colores';

interface PropiedadesEtiqueta {
  nombre: string;
  valor: string;
  de: Departamento;
  icono?: ReactNode;
  children?: ReactNode;
  alPulsar: () => void;
}

export function Etiqueta({ nombre, valor, de, icono, children, alPulsar }: PropiedadesEtiqueta) {
  return (
    <button
      type="button"
      data-dato={nombre}
      aria-label={`${nombre}: ${valor}`}
      title={`${nombre}: ${valor}`}
      className="sobre-color relative inline-flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full text-sm font-medium outline-principal transition-colors after:absolute after:-inset-x-1 after:-inset-y-2 focus-visible:outline-3 focus-visible:-outline-offset-3 motion-reduce:transition-none"
      style={{ backgroundColor: pedirColorSuave(de) }}
      onClick={alPulsar}
    >
      {icono}
      {children}
    </button>
  );
}
