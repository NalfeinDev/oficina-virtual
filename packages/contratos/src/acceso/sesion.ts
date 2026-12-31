import { z } from 'zod';

export const esquemaSesionActual = z.strictObject({
  nombre: z.string(),
  correo: z.string(),
});

export type SesionActual = z.infer<typeof esquemaSesionActual>;
