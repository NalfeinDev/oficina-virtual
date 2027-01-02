import type { Departamento } from '@oficina/contratos/departamentos/departamento';

const CON_SEMANA: readonly Departamento[] = ['coordinacion', 'hogar'];

export function tieneSemana(departamento: Departamento): boolean {
  return CON_SEMANA.includes(departamento);
}
