import { z } from 'zod';

export const PUERTO_DE_LA_BASE_POR_DEFECTO = 5433;

const PUERTO_MAXIMO = 65_535;
const SEPARADOR = ',';

const esquemaPuerto = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.int().min(1).max(PUERTO_MAXIMO));

const esquemaEntorno = z.object({
  DIRECCION: z.ipv4(),
  PUERTO: esquemaPuerto,
  BD_PUERTO: esquemaPuerto.default(PUERTO_DE_LA_BASE_POR_DEFECTO),
  BD_CONTRASENA_APP: z.string().min(1),
  ORIGEN_PUBLICO: z.string().refine(esUnOrigenSeguro),
  PROXIES_DE_CONFIANZA: z
    .string()
    .default('')
    .transform((lista) => lista.split(SEPARADOR).filter(Boolean))
    .pipe(z.array(z.union([z.ipv4(), z.ipv6(), z.cidrv4(), z.cidrv6()]))),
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

function esUnOrigenSeguro(valor: string): boolean {
  const direccion = URL.parse(valor);
  if (!direccion || direccion.origin !== valor) return false;
  return direccion.protocol === 'https:' || direccion.hostname === 'localhost';
}

function describirProblema(nombre: string, valor: string | undefined): string {
  return valor ? `${nombre} no es válida.` : `Falta ${nombre}.`;
}
