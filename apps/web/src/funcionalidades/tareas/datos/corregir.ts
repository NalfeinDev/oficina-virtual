import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { listarSemana } from '../../../compartido/fechas/dias';
import type { Cuando, Tarea, TareaNueva } from '../tarea';
import type { Alcance } from './mover';
import { buscarDiaDesde, cambiarUnoDeSusDias } from './repetir';
import { abrirSerieDesde, sacarDeLaSerie } from './repetidas';

export type Correcciones = Partial<Cuando & { departamento: Departamento }>;

const SIN_DIA = {
  hora: undefined,
  duracion: undefined,
  repeticion: undefined,
  pauta: undefined,
};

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
    ...cuadrarSusDias(actual, cambio, diaSiFalta),
  };
}

function cuadrarSusDias(actual: Cuando, cambio: Correcciones, diaSiFalta: string): Correcciones {
  const { repeticion, pauta, dia = diaSiFalta } = { ...actual, ...cambio };
  if (repeticion !== 'semana' || !pauta?.dias) return {};
  if (!('pauta' in cambio)) {
    return cambio.dia ? { pauta: cambiarUnoDeSusDias(pauta, actual.dia, cambio.dia) } : {};
  }
  const [lunes = dia] = listarSemana(dia);
  const sigueValiendo = buscarDiaDesde(dia, pauta.dias) === dia;
  const desde = lunes > diaSiFalta ? lunes : diaSiFalta;
  return { dia: sigueValiendo ? dia : buscarDiaDesde(desde, pauta.dias) };
}

export type Cambio = Partial<TareaNueva>;

interface Correccion {
  id: string;
  cambio: Cambio;
  alcance: Alcance;
  hoy: string;
}

export function corregirTarea(tareas: Tarea[], { id, cambio, alcance, hoy }: Correccion): Tarea[] {
  const cambian =
    alcance === 'soloEsta'
      ? { tareas: sacarDeLaSerie(tareas, id, hoy), id }
      : abrirSerieDesde(tareas, id);
  return cambian.tareas.map((una) => {
    if (una.id !== cambian.id) return una;
    const corregida = { ...una, ...cambio, ...completarCorreccion(una, cambio, hoy) };
    const { repeticion, repiteDesde, dia } = corregida;
    const seRepiteDeOtraForma = repeticion !== una.repeticion;
    return {
      ...corregida,
      repiteDesde: repeticion && (seRepiteDeOtraForma ? dia : (repiteDesde ?? dia)),
    };
  });
}
