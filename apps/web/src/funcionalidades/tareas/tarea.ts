import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import type { Pauta, Repeticion } from '@oficina/contratos/tareas/repeticion';
import type { TareaGuardada } from '@oficina/contratos/tareas/tarea';

export const TEXTOS_DE_LA_REPETICION = {
  dia: 'Cada día',
  semana: 'Cada semana',
  mes: 'Cada mes',
  anio: 'Cada año',
} as const satisfies Record<Repeticion, string>;

export interface Cuando {
  dia?: string | undefined;
  hora?: string | undefined;
  duracion?: number | undefined;
  repeticion?: Repeticion | undefined;
  pauta?: Pauta | undefined;
}

export interface TareaNueva extends Cuando {
  texto: string;
  departamento: Departamento;
  descripcion?: string;
}

export interface Tarea extends TareaGuardada {
  sinDias?: string[];
}
