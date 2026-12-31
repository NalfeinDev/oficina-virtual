import { z } from 'zod';

const SEIS_CIFRAS = /^[0-9]{6}$/;

export const esquemaCodigo = z.strictObject({
  codigo: z.string().regex(SEIS_CIFRAS, 'Escribe las 6 cifras del código.'),
  confiar: z.boolean(),
});

export type Codigo = z.infer<typeof esquemaCodigo>;
