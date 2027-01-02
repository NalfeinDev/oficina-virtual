import { z } from 'zod';

import { esquemaDia } from '../comun/dia.js';

const ENTRE_LA_SERIE_Y_SU_DIA = '@';

const esquemaPartes = z.union([z.tuple([z.uuid()]), z.tuple([z.uuid(), esquemaDia])]);

export const esquemaIdDeTarea = z
  .string()
  .refine(
    (id) =>
      id === id.toLowerCase() && esquemaPartes.safeParse(id.split(ENTRE_LA_SERIE_Y_SU_DIA)).success,
    {
      error: 'Esa tarea no es válida.',
    },
  );

export function juntarId(serie: string, dia: string): string {
  return `${serie}${ENTRE_LA_SERIE_Y_SU_DIA}${dia}`;
}

export function separarId(id: string): { serie: string; dia: string | undefined } {
  const [serie = id, dia] = id.split(ENTRE_LA_SERIE_Y_SU_DIA);
  return { serie, dia };
}
