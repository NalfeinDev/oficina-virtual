import { z } from 'zod';

const PRIMER_DIA = '2000-01-01';
const ULTIMO_DIA = '2100-12-31';

export const esquemaDia = z.iso
  .date()
  .refine((dia) => dia >= PRIMER_DIA && dia <= ULTIMO_DIA, 'Esa fecha queda demasiado lejos.');

export const esquemaHora = z.iso.time({ precision: -1 });
