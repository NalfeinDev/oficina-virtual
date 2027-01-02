import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { cn } from 'cn';
import type { ReactNode } from 'react';

import { pedirColorSuave } from '../../../compartido/departamentos/colores';

interface PropiedadesEtiqueta {
  nombre: string;
  valor: string | undefined;
  siFalta?: string;
  icono?: ReactNode;
  soloIcono?: boolean;
  de?: Departamento;
  estaAbierta: boolean;
  alPulsar: (origen: Element) => void;
}

export function Etiqueta({
  nombre,
  valor,
  siFalta,
  icono,
  soloIcono = false,
  de,
  estaAbierta,
  alPulsar,
}: PropiedadesEtiqueta) {
  const leida = `${nombre}: ${valor ?? siFalta}`;

  return (
    <button
      type="button"
      aria-expanded={estaAbierta}
      aria-label={leida}
      title={soloIcono ? leida : nombre}
      className={cn(
        'relative inline-flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full text-sm font-medium outline-principal transition-colors after:absolute after:-inset-x-1 after:-inset-y-2 focus-visible:outline-3 focus-visible:outline-offset-2 motion-reduce:transition-none',
        valor ? 'bg-principal-suave text-tinta' : 'text-tinta-suave hover:bg-principal-suave',
        estaAbierta && 'inset-ring inset-ring-principal',
        !soloIcono && 'px-2',
        de && 'sobre-color pl-0',
      )}
      style={de && { backgroundColor: pedirColorSuave(de) }}
      onClick={({ currentTarget }) => alPulsar(currentTarget)}
    >
      {icono}
      {!soloIcono && (valor ?? siFalta)}
    </button>
  );
}
