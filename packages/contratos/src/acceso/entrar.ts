import { z } from 'zod';

import { esquemaContrasena } from './contrasena.js';
import { esquemaCorreo } from './correo.js';

export const esquemaEntrar = z.strictObject({
  correo: esquemaCorreo,
  contrasena: esquemaContrasena,
});

export const esquemaResultadoDeEntrar = z.strictObject({
  siguiente: z.enum(['codigo', 'oficina']),
});

export type Entrar = z.infer<typeof esquemaEntrar>;
export type ResultadoDeEntrar = z.infer<typeof esquemaResultadoDeEntrar>;
