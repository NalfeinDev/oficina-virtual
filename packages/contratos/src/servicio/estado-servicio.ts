import { z } from 'zod';

export const esquemaEstadoServicio = z.strictObject({
  estado: z.literal('bien'),
});

export type EstadoServicio = z.infer<typeof esquemaEstadoServicio>;
