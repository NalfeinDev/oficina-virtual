import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import type { Cuando, Tarea, TareaNueva } from '../tarea';
import type { Alcance } from './mover';
import { leerLaSerie, sacarDeLaSerie } from './repetidas';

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

export type Cambio = Partial<TareaNueva & { notas: string }>;

interface Correccion {
  id: string;
  cambio: Cambio;
  alcance: Alcance;
  hoy: string;
}

export function corregirTarea(tareas: Tarea[], { id, cambio, alcance, hoy }: Correccion): Tarea[] {
  const quedan = alcance === 'soloEsta' ? sacarDeLaSerie(tareas, id, hoy) : tareas;
  const laQueCambia = quedan.some((una) => una.id === id) ? id : leerLaSerie(id);
  return quedan.map((una) => {
    if (una.id !== laQueCambia) return una;
    const corregida = { ...una, ...cambio, ...completarCorreccion(una, cambio, hoy) };
    const { repeticion, repiteDesde, dia } = corregida;
    return { ...corregida, repiteDesde: repeticion && (repiteDesde ?? dia) };
  });
}
