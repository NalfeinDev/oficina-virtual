import { z } from 'zod';

import { esquemaSeisCifras } from './segundo-factor.js';

export const esquemaCodigo = z.strictObject({
  codigo: esquemaSeisCifras,
  confiar: z.boolean(),
});

export type Codigo = z.infer<typeof esquemaCodigo>;
