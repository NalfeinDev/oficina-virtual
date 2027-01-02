import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import type { CSSProperties } from 'react';

export function pedirColor(departamento: Departamento): string {
  return `var(--color-departamento-${departamento})`;
}

export function pedirColorSuave(departamento: Departamento): string {
  return `color-mix(in srgb-linear, ${pedirColor(departamento)} 65%, white)`;
}

export function pintarTarjetaDe(departamento: Departamento): CSSProperties {
  const color = pedirColor(departamento);
  const suTono = {
    '--color-principal': `color-mix(in srgb, ${color} 40%, black)`,
    '--color-principal-encima': `color-mix(in srgb, ${color} 32%, black)`,
    '--color-principal-pulsado': `color-mix(in srgb, ${color} 24%, black)`,
    '--color-principal-suave': 'color-mix(in srgb, white 40%, transparent)',
  };
  return { backgroundColor: pedirColorSuave(departamento), ...suTono };
}
