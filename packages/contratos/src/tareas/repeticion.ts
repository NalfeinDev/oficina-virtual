import { z } from 'zod';

import { esquemaDia } from '../comun/dia.js';

export const esquemaRepeticion = z.enum(['dia', 'semana', 'mes', 'anio']);

const DOMINGO = 6;

export const esquemaPauta = z.strictObject({
  dias: z
    .array(z.int().min(0).max(DOMINGO))
    .min(1)
    .refine((dias) => new Set(dias).size === dias.length, 'Hay un día repetido.')
    .optional(),
  porSemana: z.boolean().optional(),
  hasta: esquemaDia.optional(),
});

export const REPETICIONES = esquemaRepeticion.options;

export type Repeticion = z.infer<typeof esquemaRepeticion>;
export type Pauta = z.infer<typeof esquemaPauta>;
