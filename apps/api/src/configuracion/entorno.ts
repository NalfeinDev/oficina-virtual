import { createSecretKey, type KeyObject } from 'node:crypto';

import { z } from 'zod';

export const PUERTO_DE_LA_BASE_POR_DEFECTO = 5433;

const PUERTO_MAXIMO = 65_535;
const SEPARADOR = ',';

const esquemaPuerto = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.int().min(1).max(PUERTO_MAXIMO));

const VERSION_MAXIMA_DE_LA_CLAVE = 255;
const CIFRAS_DE_LA_CLAVE = 64;
const VERSION_Y_CLAVE = /^[1-9]\d{0,2}:[0-9a-f]{64}$/;

export interface Llavero {
  versionActual: number;
  claves: ReadonlyMap<number, KeyObject>;
}

const esquemaVersionYClave = z
  .string()
  .regex(VERSION_Y_CLAVE)
  .transform((entrada) => ({
    version: Number.parseInt(entrada, 10),
    clave: entrada.slice(-CIFRAS_DE_LA_CLAVE),
  }))
  .refine(({ version }) => version <= VERSION_MAXIMA_DE_LA_CLAVE);

const esquemaLlavero = z
  .string()
  .min(1)
  .transform((lista) => lista.split(SEPARADOR))
  .pipe(z.array(esquemaVersionYClave))
  .refine((entradas) => sonDistintas(entradas.map(({ version }) => version)))
  .refine((entradas) => sonDistintas(entradas.map(({ clave }) => clave)))
  .transform((entradas): Llavero => ({
    versionActual: Math.max(...entradas.map(({ version }) => version)),
    claves: new Map(entradas.map(({ version, clave }) => [version, createSecretKey(clave, 'hex')])),
  }));

const esquemaEntorno = z.object({
  DIRECCION: z.ipv4(),
  PUERTO: esquemaPuerto,
  BD_PUERTO: esquemaPuerto.default(PUERTO_DE_LA_BASE_POR_DEFECTO),
  BD_CONTRASENA_APP: z.string().min(1),
  CLAVES_DE_CIFRADO: esquemaLlavero,
  PIMIENTAS: esquemaLlavero,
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

function sonDistintas(valores: unknown[]): boolean {
  return new Set(valores).size === valores.length;
}

function esUnOrigenSeguro(valor: string): boolean {
  const direccion = URL.parse(valor);
  if (!direccion || direccion.origin !== valor) return false;
  return direccion.protocol === 'https:' || direccion.hostname === 'localhost';
}

function describirProblema(nombre: string, valor: string | undefined): string {
  return valor ? `${nombre} no es válida.` : `Falta ${nombre}.`;
}
