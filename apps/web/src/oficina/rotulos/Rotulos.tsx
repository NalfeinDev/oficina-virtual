import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { cn } from 'cn';
import type { RefObject } from 'react';

import { type LugarConRotulo, LUGARES_CON_ROTULO } from './lugares-con-rotulo';

interface PropiedadesRotulos {
  contenedor: RefObject<HTMLDivElement | null>;
  elegido?: Departamento | undefined;
  estaLaListaAbierta?: boolean;
}

export function Rotulos({ contenedor, elegido, estaLaListaAbierta = false }: PropiedadesRotulos) {
  return (
    <div
      ref={contenedor}
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden select-none',
        estaLaListaAbierta && 'max-md:opacity-0',
      )}
    >
      {LUGARES_CON_ROTULO.map((lugar) => (
        <div
          key={lugar.id}
          data-elegido={lugar.id === elegido || undefined}
          className="sobre-cristal group invisible absolute top-0 left-0 text-center whitespace-nowrap text-tinta will-change-transform data-formato:visible"
        >
          {lugar.avatar ? <RotuloDeDepartamento {...lugar} /> : <RotuloDiscreto {...lugar} />}
        </div>
      ))}
    </div>
  );
}

function RotuloDeDepartamento({ avatar, nombre }: LugarConRotulo) {
  return (
    <div className="rounded-base bg-superficie/90 px-2 shadow-superficie group-data-elegido:bg-tinta group-data-elegido:text-superficie">
      <p className="text-sm leading-5 font-bold">{avatar}</p>
      <p className="text-xs leading-4 group-data-[formato=corto]:hidden">{nombre}</p>
    </div>
  );
}

function RotuloDiscreto({ nombre }: LugarConRotulo) {
  return (
    <p className="rounded-minimo bg-superficie/50 dark:bg-superficie/90 px-1 text-xs leading-5">
      {nombre}
    </p>
  );
}
