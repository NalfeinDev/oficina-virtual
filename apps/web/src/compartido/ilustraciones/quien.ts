import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { pedirColor } from '../departamentos/colores';
import { FICHAS_DE_DEPARTAMENTOS } from '../departamentos/departamentos';

export type Quien = Departamento | 'tecnico';

export function nombrar(quien: Quien): string {
  return quien === 'tecnico' ? 'Ignacio' : FICHAS_DE_DEPARTAMENTOS[quien].avatar;
}

export function pedirFondoDelRetrato(quien: Quien): string {
  return quien === 'tecnico' ? 'var(--color-apagado)' : pedirColor(quien);
}
