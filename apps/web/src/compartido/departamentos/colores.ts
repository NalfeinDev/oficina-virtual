import type { Departamento } from '@oficina/contratos/departamentos/departamento';

export function pedirColor(departamento: Departamento): string {
  return `var(--color-departamento-${departamento})`;
}

export function pedirColorSuave(departamento: Departamento): string {
  return `color-mix(in srgb-linear, ${pedirColor(departamento)} 65%, white)`;
}
