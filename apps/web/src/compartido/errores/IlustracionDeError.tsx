import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { pedirColor } from '../departamentos/colores';
import { ASPECTO_DE_LOS_AGENTES } from './aspecto-de-los-agentes';
import { DIBUJOS } from './dibujos';
import type { Dibujo } from './fallos';

interface PropiedadesIlustracionDeError {
  agente: Departamento;
  dibujo: Dibujo;
}

export function IlustracionDeError({ agente, dibujo }: PropiedadesIlustracionDeError) {
  const { piel, pelo } = ASPECTO_DE_LOS_AGENTES[agente];
  const Objeto = DIBUJOS[dibujo];

  return (
    <svg aria-hidden viewBox="0 0 200 120" className="h-auto w-48 max-w-full shrink-0">
      <ellipse cx="100" cy="110" rx="96" ry="10" className="fill-fondo" />
      <g fill={pedirColor(agente)}>
        <path d="M34 110v-8a22 22 0 0 1 22-22h20a22 22 0 0 1 22 22v8z" />
      </g>
      <rect x="36" y="22" width="60" height="56" rx="22" fill={piel} />
      <path
        d="M34 50v-6a26 26 0 0 1 26-26h12a26 26 0 0 1 26 26v6c-12 0-20-4-26-11-8 7-20 11-38 11z"
        fill={pelo}
      />
      <g className="fill-tinta">
        <circle cx="56" cy="57" r="3" />
        <circle cx="76" cy="57" r="3" />
      </g>
      <path d="M61 68q5-3 10 0" className="fill-none stroke-tinta stroke-2" strokeLinecap="round" />
      <Objeto />
    </svg>
  );
}
