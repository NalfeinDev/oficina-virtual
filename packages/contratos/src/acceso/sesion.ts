import { z } from 'zod';

export const esquemaSesionActual = z.strictObject({
  nombre: z.string(),
  correo: z.string(),
  quedanCodigosDeRecuperacion: z.int().min(0),
  estaIdentificada: z.boolean(),
});

export type SesionActual = z.infer<typeof esquemaSesionActual>;
