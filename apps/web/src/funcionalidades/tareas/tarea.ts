import type { Departamento } from '@oficina/contratos/departamentos/departamento';

export const REPETICIONES = ['dia', 'semana', 'mes'] as const;
export type Repeticion = (typeof REPETICIONES)[number];

export const TEXTOS_DE_LA_REPETICION = {
  dia: 'Cada día',
  semana: 'Cada semana',
  mes: 'Cada mes',
} as const satisfies Record<Repeticion, string>;

export interface Cuando {
  dia: string | undefined;
  hora: string | undefined;
  duracion: number | undefined;
  repeticion: Repeticion | undefined;
}

export interface TareaNueva extends Cuando {
  texto: string;
  departamento: Departamento;
  descripcion?: string;
}

export const MAXIMO_DE_LA_DESCRIPCION = 500;

export interface Tarea extends TareaNueva {
  id: string;
  hechaEl: string | undefined;
  repiteDesde: string | undefined;
  vieneDe: string | undefined;
  sinDias: string[];
  apuntadaEl: string;
  estabaPara: string | undefined;
  descripcion: string;
}
