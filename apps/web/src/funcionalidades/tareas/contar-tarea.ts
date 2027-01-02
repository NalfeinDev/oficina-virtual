import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { FICHAS_DE_DEPARTAMENTOS } from '../../compartido/departamentos/departamentos';
import { redactarParaCuando } from '../../compartido/fechas/redactar-dia';
import { type Tarea, TEXTOS_DE_LA_REPETICION } from './tarea';

const EN_DISCRETO: readonly Departamento[] = ['salud', 'gastos'];

interface TareaContada {
  texto: string;
  detalle: string;
  seHaPasado: boolean;
}

export function contarTarea(tarea: Tarea, panel: Departamento, hoy: string): TareaContada {
  const { departamento, texto, dia, hora, repeticion, hechaEl } = tarea;
  const esDiscreta = departamento !== panel && EN_DISCRETO.includes(departamento);
  const seHaPasado = !hechaEl && dia !== undefined && dia < hoy;
  const detalles = seHaPasado
    ? [`Lo dejaste para ${redactarParaCuando(dia, hoy)}`]
    : [hora, !esDiscreta && repeticion && TEXTOS_DE_LA_REPETICION[repeticion]];

  return {
    texto: esDiscreta ? contarEnDiscreto(tarea) : texto,
    detalle: detalles.filter(Boolean).join(' · '),
    seHaPasado,
  };
}

function contarEnDiscreto({ hora, departamento }: Tarea): string {
  return hora ? 'Cita' : `Algo con ${FICHAS_DE_DEPARTAMENTOS[departamento].avatar}`;
}
