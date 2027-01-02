import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { useMomento } from '../../compartido/fechas/useMomento';
import { useTareas } from './tareas.consultas';

export function useTareasDelPanel(departamento: Departamento) {
  const { dia: hoy, hora } = useMomento();
  const todas = useTareas();
  const esLaPortada = departamento === 'coordinacion';

  return {
    hoy,
    hora,
    tareas: esLaPortada ? todas : todas.filter((una) => una.departamento === departamento),
  };
}
