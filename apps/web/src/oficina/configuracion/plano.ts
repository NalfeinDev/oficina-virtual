import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { DISTANCIA_ENTRE_CENTROS } from './medidas';

type Casilla = -1 | 0 | 1;

interface LugarEnElPlano {
  x: Casilla;
  z: Casilla;
}

/** En pantalla, `x` crece hacia abajo a la derecha y `z`, hacia abajo a la izquierda. */
export const PLANO = {
  creativos: { x: -1, z: -1 },
  correo: { x: 0, z: -1 },
  mascota: { x: 1, z: -1 },
  estudios: { x: -1, z: 0 },
  coordinacion: { x: 0, z: 0 },
  gastos: { x: 1, z: 0 },
  hogar: { x: -1, z: 1 },
  gestiones: { x: 0, z: 1 },
  salud: { x: 1, z: 1 },
} as const satisfies Record<Departamento, LugarEnElPlano>;

export function calcularCentroDeZona(departamento: Departamento): { x: number; z: number } {
  const { x, z } = PLANO[departamento];
  return { x: x * DISTANCIA_ENTRE_CENTROS, z: z * DISTANCIA_ENTRE_CENTROS };
}
