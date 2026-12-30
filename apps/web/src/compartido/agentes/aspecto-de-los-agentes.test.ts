import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { expect, it } from 'vitest';

import { ASPECTO_DE_LOS_AGENTES } from './aspecto-de-los-agentes';

it.each(['peinado', 'complemento'] as const)('cada agente tiene su propio %s', (rasgo) => {
  const rasgos = DEPARTAMENTOS.map((id) => ASPECTO_DE_LOS_AGENTES[id][rasgo]);

  expect(new Set(rasgos).size).toBe(DEPARTAMENTOS.length);
});
