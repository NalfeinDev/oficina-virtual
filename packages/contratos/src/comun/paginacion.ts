import { z } from 'zod';

export const ELEMENTOS_POR_PAGINA = 10;

const NUMERO_DE_PAGINA = /^[1-9][0-9]{0,5}$/;

export const esquemaPeticionDePagina = z.strictObject({
  pagina: z
    .string()
    .regex(NUMERO_DE_PAGINA, 'Esa página no existe.')
    .default('1')
    .transform(Number),
});

export function crearEsquemaDePagina<Elemento extends z.ZodType>(elemento: Elemento) {
  return z.strictObject({
    elementos: z.array(elemento).max(ELEMENTOS_POR_PAGINA),
    pagina: z.int().min(1),
    elementosPorPagina: z.literal(ELEMENTOS_POR_PAGINA),
    totalElementos: z.int().min(0),
    totalPaginas: z.int().min(0),
  });
}

export type PeticionDePagina = z.infer<typeof esquemaPeticionDePagina>;
