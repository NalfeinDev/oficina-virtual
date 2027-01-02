import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import type { Cuando, Tarea, TareaNueva } from '../tarea';
import { leerLaSerie } from './repetidas';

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

export function corregirTarea(
  tareas: Tarea[],
  id: string,
  cambio: Partial<TareaNueva & { notas: string }>,
  hoy: string,
): Tarea[] {
  const laQueCambia = tareas.some((una) => una.id === id) ? id : leerLaSerie(id);
  return tareas.map((una) => {
    if (una.id !== laQueCambia) return una;
    const corregida = { ...una, ...cambio, ...completarCorreccion(una, cambio, hoy) };
    const { repeticion, repiteDesde, dia } = corregida;
    return { ...corregida, repiteDesde: repeticion && (repiteDesde ?? dia) };
  });
}
