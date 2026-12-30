import { z } from 'zod';

const PUERTO_MAXIMO = 65_535;

const esquemaEntorno = z.object({
  DIRECCION: z.ipv4(),
  PUERTO: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.int().min(1).max(PUERTO_MAXIMO)),
});

export type Entorno = z.infer<typeof esquemaEntorno>;

export class ErrorDeEntorno extends Error {
  override readonly name = 'ErrorDeEntorno';
}

export function leerEntorno(variables: Record<string, string | undefined>): Entorno {
  const resultado = esquemaEntorno.safeParse(variables);
  if (resultado.success) return resultado.data;

  const nombres = new Set(resultado.error.issues.map(({ path }) => String(path[0])));
  const problemas = [...nombres].map((nombre) => describirProblema(nombre, variables[nombre]));
  throw new ErrorDeEntorno(`Revisa las variables de entorno. ${problemas.join(' ')}`);
}

// Solo el nombre: el valor puede ser un secreto y esto acaba en los registros.
function describirProblema(nombre: string, valor: string | undefined): string {
  return valor ? `${nombre} no es válida.` : `Falta ${nombre}.`;
}
