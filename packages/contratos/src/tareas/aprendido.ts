import { z } from 'zod';

import { esquemaDepartamento } from '../departamentos/departamento.js';
import { MAXIMO_DEL_TEXTO } from './tarea.js';

const MAXIMO_DE_PALABRAS_NUEVAS = 100;

const esquemaPalabras = z
  .string()
  .max(MAXIMO_DEL_TEXTO)
  .regex(/^[\p{L}\d]+(?:[ -][\p{L}\d]+)*$/u);

export const esquemaAprendido = z.strictObject({
  palabras: z.record(esquemaPalabras, esquemaDepartamento),
});

export const esquemaAprender = z.strictObject({
  palabras: esquemaAprendido.shape.palabras.refine(
    (palabras) => Object.keys(palabras).length <= MAXIMO_DE_PALABRAS_NUEVAS,
    'Son demasiadas palabras a la vez.',
  ),
});

export type Aprendido = z.infer<typeof esquemaAprendido>;
