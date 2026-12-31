import { z } from 'zod';

import { esquemaCodigoDeAcceso } from './segundo-factor.js';

export const esquemaCodigo = z.strictObject({
  codigo: esquemaCodigoDeAcceso,
  confiar: z.boolean(),
});

export type Codigo = z.infer<typeof esquemaCodigo>;
