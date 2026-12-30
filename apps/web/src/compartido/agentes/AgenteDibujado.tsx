import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { pedirColor } from '../departamentos/colores';
import { ASPECTO_DE_LOS_AGENTES } from './aspecto-de-los-agentes';
import { COMPLEMENTOS } from './complementos';
import { type Expresion, EXPRESIONES } from './expresiones';
import { PEINADOS } from './peinados';

interface PropiedadesAgenteDibujado {
  agente: Departamento;
  expresion: Expresion;
}

export function AgenteDibujado({ agente, expresion }: PropiedadesAgenteDibujado) {
  const { piel, pelo, peinado, complemento } = ASPECTO_DE_LOS_AGENTES[agente];
  const trazos = PEINADOS[peinado];
  const Complemento = COMPLEMENTOS[complemento];
  const Expresion = EXPRESIONES[expresion];

  return (
    <g>
      {'detras' in trazos && <path d={trazos.detras} fill={pelo} />}
      <path d="M34 110v-8a22 22 0 0 1 22-22h20a22 22 0 0 1 22 22v8z" fill={pedirColor(agente)} />
      <rect x="36" y="22" width="60" height="56" rx="22" fill={piel} />
      <path d={trazos.delante} fill={pelo} />
      <Complemento piel={piel} />
      <g className="fill-none stroke-tinta stroke-2" strokeLinecap="round" strokeLinejoin="round">
        <Expresion />
      </g>
    </g>
  );
}
