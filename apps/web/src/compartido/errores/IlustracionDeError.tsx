import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { AgenteDibujado } from '../agentes/AgenteDibujado';
import type { Expresion } from '../agentes/expresiones';
import { DIBUJOS } from './dibujos';
import type { Dibujo } from './fallos';

interface PropiedadesIlustracionDeError {
  agente: Departamento;
  expresion: Expresion;
  dibujo: Dibujo;
}

export function IlustracionDeError({ agente, expresion, dibujo }: PropiedadesIlustracionDeError) {
  const Objeto = DIBUJOS[dibujo];

  return (
    <svg aria-hidden viewBox="0 0 200 120" className="h-auto w-48 max-w-full shrink-0">
      <ellipse cx="100" cy="110" rx="96" ry="10" className="fill-fondo" />
      <AgenteDibujado agente={agente} expresion={expresion} />
      <Objeto />
    </svg>
  );
}
