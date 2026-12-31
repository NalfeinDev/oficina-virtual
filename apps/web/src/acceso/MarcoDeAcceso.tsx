import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import type { ReactNode } from 'react';

import { AgenteDibujado } from '../compartido/agentes/AgenteDibujado';
import { FICHAS_DE_DEPARTAMENTOS } from '../compartido/departamentos/departamentos';

const AGENTE_DE_LA_ENTRADA: Departamento = 'coordinacion';

interface PropiedadesMarcoDeAcceso {
  titulo: string;
  frase: string;
  children: ReactNode;
}

export function MarcoDeAcceso({ titulo, frase, children }: PropiedadesMarcoDeAcceso) {
  return (
    <main className="flex min-h-dvh flex-col items-center bg-fondo px-margen py-6 text-tinta sm:justify-center">
      <div className="w-full max-w-md">
        <div className="flex items-end gap-3 px-5 bajo:hidden">
          <svg aria-hidden viewBox="28 6 76 104" className="h-28 shrink-0">
            <AgenteDibujado agente={AGENTE_DE_LA_ENTRADA} expresion="mediaSonrisa" />
          </svg>
          <p className="pb-5 leading-6">
            «{frase}»
            <span className="block text-sm text-tinta-suave">
              {FICHAS_DE_DEPARTAMENTOS[AGENTE_DE_LA_ENTRADA].avatar}
            </span>
          </p>
        </div>
        <div className="-mx-1.5 h-3 rounded-full bg-mueble-madera bajo:hidden" />
        <div className="mx-1.5 flex flex-col gap-5 rounded-b-superficie bg-superficie p-5 shadow-superficie sm:p-7 bajo:rounded-t-superficie">
          <h1 className="text-2xl leading-8 font-bold">{titulo}</h1>
          {children}
        </div>
      </div>
    </main>
  );
}
