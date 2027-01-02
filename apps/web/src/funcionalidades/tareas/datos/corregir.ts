import { listarSemana } from '@oficina/contratos/comun/dias';
import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { buscarDiaDesde, cambiarUnoDeSusDias } from '@oficina/contratos/tareas/repetir';
import type { TareaGuardada, Tareas } from '@oficina/contratos/tareas/tarea';

import type { Cuando, TareaNueva } from '../tarea';
import { buscarGuardada, poner } from './guardadas';
import type { Alcance } from './mover';
import {
  abrirSerieDesde,
  dejarDeRepetir,
  empezarARepetir,
  olvidarLosBorrados,
  sacarSuDia,
} from './series';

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

export function corregirTarea(guardadas: Tareas, { id, cambio, alcance, hoy }: Correccion): Tareas {
  const propia = buscarGuardada(guardadas, id);
  const esDeUnaSerie = !propia || propia.repeticion !== undefined;
  if (esDeUnaSerie && alcance === 'todas') return corregirLaSerie(guardadas, id, cambio, hoy);

  const deAntes = sacarSuDia(guardadas, id);
  if (!deAntes) return guardadas;
  const corregida = ponerElCambio(deAntes, cambio, hoy);
  return corregida.repeticion
    ? empezarARepetir(guardadas, deAntes, corregida)
    : poner(guardadas, corregida);
}

function corregirLaSerie(guardadas: Tareas, id: string, cambio: Cambio, hoy: string): Tareas {
  const { guardadas: abiertas, serie } = abrirSerieDesde(guardadas, id, hoy);
  if (!serie) return guardadas;
  const corregida = ponerElCambio(serie, cambio, hoy);
  if (!corregida.repeticion) {
    return olvidarLosBorrados(poner(abiertas, dejarDeRepetir(corregida)), serie.id);
  }
  const empiezaDeOtraForma =
    corregida.repeticion !== serie.repeticion ||
    corregida.dia !== serie.dia ||
    corregida.pauta?.porSemana !== serie.pauta?.porSemana;
  return poner(
    abiertas,
    empiezaDeOtraForma ? { ...corregida, repiteDesde: corregida.dia } : corregida,
  );
}

function ponerElCambio(tarea: TareaGuardada, cambio: Cambio, hoy: string): TareaGuardada {
  return { ...tarea, ...cambio, ...completarCorreccion(tarea, cambio, hoy) };
}
