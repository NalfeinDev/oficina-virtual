import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import type { Cuando } from '../tarea';

export type Correcciones = Partial<Cuando & { departamento: Departamento }>;

const SIN_DIA = { hora: undefined, duracion: undefined, repeticion: undefined };

export function completarCorreccion(
  actual: Cuando,
  cambio: Correcciones,
  diaSiFalta: string,
): Correcciones {
  const queda = { ...actual, ...cambio };
  if ('dia' in cambio && !cambio.dia) return { ...cambio, ...SIN_DIA };
  return {
    ...cambio,
    ...(!queda.hora && queda.duracion && { duracion: undefined }),
    ...(!queda.dia && (queda.hora ?? queda.repeticion) && { dia: diaSiFalta }),
  };
}
