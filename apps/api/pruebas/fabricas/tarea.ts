import { randomUUID } from 'node:crypto';

import type {
  CambiosDeTareas,
  TareaGuardada,
  Tareas,
  VersionVista,
} from '@oficina/contratos/tareas/tarea';

import type { ApiConBase } from '../apoyo/api-con-base.js';
import type { Navegador } from '../apoyo/navegador.js';

export const HOY = '2026-12-01';

export function inventarTarea(datos: Partial<TareaGuardada> = {}): TareaGuardada {
  return {
    id: randomUUID(),
    version: 0,
    texto: 'Regar las plantas',
    descripcion: '',
    departamento: 'hogar',
    apuntadaEl: HOY,
    ...datos,
  };
}

export function inventarSerie(datos: Partial<TareaGuardada> = {}): TareaGuardada {
  const { dia = HOY } = datos;
  return inventarTarea({ dia, repeticion: 'semana', repiteDesde: dia, ...datos });
}

export function inventarUnDia(
  { repeticion: _repeticion, repiteDesde: _desde, pauta: _pauta, ...serie }: TareaGuardada,
  dia: string,
  datos: Partial<TareaGuardada> = {},
): TareaGuardada {
  return { ...serie, id: `${serie.id}@${dia}`, dia, version: 0, ...datos };
}

export const verVersion = ({ id, version }: VersionVista): VersionVista => ({ id, version });

export function mandarCambios(quien: Navegador, cambios: Partial<CambiosDeTareas>) {
  return quien.enviarA('/tareas/cambios', { guardar: [], quitar: [], soltar: [], ...cambios });
}

export async function leerTareas(
  quien: Navegador,
  desde = '2026-11-01',
  hasta = '2027-11-01',
): Promise<Tareas> {
  const { body, status } = await quien.leerDe(`/tareas?desde=${desde}&hasta=${hasta}`);
  if (status !== 200) throw new Error(`No se han podido leer: ${status}`);
  return body;
}

export async function entrarComoOtra(api: ApiConBase): Promise<Navegador> {
  const propia = api.usuaria;
  api.usuaria = await api.crearOtraUsuaria();
  const navegador = await api.entrarDelTodo();
  api.usuaria = propia;
  return navegador;
}
