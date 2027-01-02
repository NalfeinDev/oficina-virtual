import { sumarDias } from '@oficina/contratos/comun/dias';
import { juntarId, separarId } from '@oficina/contratos/tareas/id-de-tarea';
import type { TareaGuardada, Tareas } from '@oficina/contratos/tareas/tarea';

import { buscarElDiaQueToca } from './en-que-dia-toca';
import { buscarGuardada, poner, quitar } from './guardadas';
import { leerLaSerie } from './repetidas';

const SIN_REPETIR = { repeticion: undefined, pauta: undefined, repiteDesde: undefined } as const;
const SIN_HACER = { hechaEl: undefined, hechaALas: undefined, estabaPara: undefined } as const;

export function dejarDeRepetir(tarea: TareaGuardada): TareaGuardada {
  return { ...tarea, ...SIN_REPETIR };
}

export function sacarSuDia(guardadas: Tareas, id: string): TareaGuardada | undefined {
  const { serie, dia } = separarId(id);
  const yaSuelta = buscarGuardada(guardadas, id);
  if (yaSuelta || !dia) return yaSuelta;
  const laSerie = buscarGuardada(guardadas, serie);
  return laSerie && { ...dejarDeRepetir(laSerie), id, dia, version: 0 };
}

export function cambiarUna(
  guardadas: Tareas,
  id: string,
  cambiar: (tarea: TareaGuardada) => TareaGuardada,
): Tareas {
  const tarea = sacarSuDia(guardadas, id);
  return tarea ? poner(guardadas, cambiar(tarea)) : guardadas;
}

export function empezarARepetir(
  guardadas: Tareas,
  deAntes: TareaGuardada,
  nueva: TareaGuardada,
): Tareas {
  const esDeOtraSerie = separarId(deAntes.id).dia !== undefined;
  const serie = {
    ...nueva,
    ...SIN_HACER,
    ...(esDeOtraSerie && { id: crypto.randomUUID(), version: 0 }),
    repiteDesde: nueva.dia,
  };
  const empezada = poner(esDeOtraSerie ? quitar(guardadas, deAntes.id) : guardadas, serie);
  if (!nueva.hechaEl || !nueva.dia) return empezada;
  const yaHecha = { ...dejarDeRepetir(nueva), id: juntarId(serie.id, nueva.dia), version: 0 };
  return poner(empezada, yaHecha);
}

export function abrirSerieDesde(
  guardadas: Tareas,
  id: string,
  hoy: string,
): { guardadas: Tareas; serie: TareaGuardada | undefined } {
  const { serie: idDeLaSerie, dia: elSuyo } = separarId(id);
  const serie = buscarGuardada(guardadas, idDeLaSerie);
  if (!serie?.dia) return { guardadas, serie };
  const sinDias = listarSusDias(guardadas, idDeLaSerie);
  const dia = elSuyo ?? buscarElDiaQueToca({ ...serie, sinDias }, hoy) ?? serie.dia;
  if (dia <= serie.dia && sinDias.length === 0) return { guardadas, serie };

  const nueva = { ...serie, id: crypto.randomUUID(), dia, version: 0 };
  const queAcaba = { ...serie, pauta: { ...serie.pauta, hasta: sumarDias(dia, -1) } };
  const saltados = sinDias.filter((uno) => uno >= dia).map((uno) => juntarId(nueva.id, uno));
  const abiertas = poner(poner(guardadas, queAcaba), nueva);
  return { guardadas: saltados.reduce(quitar, abiertas), serie: nueva };
}

export function correrLosBorrados(guardadas: Tareas, serie: string, cuantos: number): Tareas {
  return {
    ...guardadas,
    diasBorrados: guardadas.diasBorrados.map((borrado) => {
      const { dia } = separarId(borrado.id);
      if (!dia || leerLaSerie(borrado.id) !== serie) return borrado;
      return { ...borrado, id: juntarId(serie, sumarDias(dia, cuantos)) };
    }),
  };
}

export function olvidarLosBorrados(guardadas: Tareas, serie: string): Tareas {
  return {
    ...guardadas,
    diasBorrados: guardadas.diasBorrados.filter(({ id }) => leerLaSerie(id) !== serie),
  };
}

function listarSusDias({ tareas, diasBorrados }: Tareas, serie: string): string[] {
  return [...tareas, ...diasBorrados].flatMap(({ id }) => {
    const { serie: suya, dia } = separarId(id);
    return suya === serie && dia ? [dia] : [];
  });
}
