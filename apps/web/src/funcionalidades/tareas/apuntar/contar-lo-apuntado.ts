import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { redactarParaCuando } from '../../../compartido/fechas/redactar-dia';
import type { Tarea } from '../tarea';

export function contarLoApuntado({ departamento, dia }: Tarea, hoy: string): string {
  const cuando = dia ? redactarParaCuando(dia, hoy) : 'algún día';
  return `Apuntado para ${cuando}, con ${FICHAS_DE_DEPARTAMENTOS[departamento].avatar}`;
}
