import {
  esquemaTareaGuardada,
  type TareaGuardada,
  type VersionVista,
} from '@oficina/contratos/tareas/tarea';

interface Existente {
  version: number;
  borradaEn: Date | null;
}

export function haCambiadoDesdeQueLaVio(
  existente: Existente | undefined,
  { version }: VersionVista,
): boolean {
  if (!existente) return version > 0;
  return existente.version !== version;
}

export function dicenLoMismo(una: TareaGuardada, otra: TareaGuardada): boolean {
  return escribirEnOrden(una) === escribirEnOrden(otra);
}

function escribirEnOrden(tarea: TareaGuardada): string {
  return JSON.stringify(esquemaTareaGuardada.parse({ ...tarea, version: 0 }));
}
