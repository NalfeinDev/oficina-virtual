import { createSecretKey, type KeyObject } from 'node:crypto';
import { BlockList, isIPv6 } from 'node:net';

import { z } from 'zod';

export const PUERTO_DE_LA_BASE_POR_DEFECTO = 5433;

const PUERTO_MAXIMO = 65_535;
const SEPARADOR = ',';

const REDES_PRIVADAS = [
  ['10.0.0.0', 8],
  ['172.16.0.0', 12],
  ['192.168.0.0', 16],
  ['127.0.0.0', 8],
  ['fc00::', 7],
  ['fe80::', 10],
] as const;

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

const ACLARACIONES: Record<string, string> = {
  PROXIES_DE_CONFIANZA:
    ': es la IP del proxy, y sin ella todas las visitas contarían como una sola',
};

const PORQUES: Record<string, string> = {
  PROXIES_DE_CONFIANZA:
    ': solo admite IP sueltas o rangos de una red privada. Con un rango público, cualquiera de él podría fingir desde dónde entra',
  IP_DE_PRUEBA: ': tiene que ser una IP, y solo sirve en desarrollo. En producción, quítala',
};

const PUERTO_CON_TLS = 465;
const PUERTO_CON_STARTTLS = 587;
const ESTE_EQUIPO = ['localhost', '127.0.0.1'];

export interface ServidorDeCorreo {
  servidor: string;
  puerto: number;
  conTls: boolean;
  exigirStartTls: boolean;
  credenciales?: { user: string; pass: string };
}

const esquemaServidorDeCorreo = z
  .url({ protocol: /^smtps?$/ })
  .transform((valor) => new URL(valor))
  .refine(({ hostname, pathname, search }) => hostname && !pathname && !search)
  .refine(({ username, password }) => Boolean(username) === Boolean(password))
  .refine(({ username, password }) => estaBienEscapado(username + password))
  .transform(describirServidorDeCorreo);

interface Publicacion {
  ORIGEN_PUBLICO?: string;
  IP_DE_PRUEBA?: string | undefined;
  PROXIES_DE_CONFIANZA?: string[];
}

const esquemaEntorno = z
  .object({
    DIRECCION: z.ipv4(),
    PUERTO: esquemaPuerto,
    BD_PUERTO: esquemaPuerto.default(PUERTO_DE_LA_BASE_POR_DEFECTO),
    BD_CONTRASENA_APP: z.string().min(1),
    CLAVES_DE_CIFRADO: esquemaLlavero,
    PIMIENTAS: esquemaLlavero,
    CORREO_SALIENTE: esquemaServidorDeCorreo,
    CORREO_REMITENTE: z.email(),
    CORREO_DE_CONTACTO: z.email(),
    NOMBRE_DE_CONTACTO: z.string().trim().min(1),
    ORIGEN_PUBLICO: z.string().refine(esUnOrigenSeguro),
    PROXIES_DE_CONFIANZA: z
      .string()
      .default('')
      .transform((lista) => lista.split(SEPARADOR).filter(Boolean))
      .pipe(
        z.array(
          z.union([
            z.ipv4(),
            z.ipv6(),
            z.union([z.cidrv4(), z.cidrv6()]).refine(esDeUnaRedPrivada),
          ]),
        ),
      ),
    IP_DE_PRUEBA: z
      .union([z.ipv4(), z.ipv6(), z.literal('').transform(() => undefined)])
      .optional(),
  })
  .refine(diceCualEsSuProxy, { path: ['PROXIES_DE_CONFIANZA'], when: () => true })
  .refine(soloFingeLaIpEnEsteEquipo, { path: ['IP_DE_PRUEBA'], when: () => true });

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

function diceCualEsSuProxy({ ORIGEN_PUBLICO, PROXIES_DE_CONFIANZA }: Publicacion): boolean {
  if (!ORIGEN_PUBLICO?.startsWith('https:')) return true;
  return Boolean(PROXIES_DE_CONFIANZA?.length);
}

function soloFingeLaIpEnEsteEquipo({ ORIGEN_PUBLICO, IP_DE_PRUEBA }: Publicacion): boolean {
  return !IP_DE_PRUEBA || Boolean(ORIGEN_PUBLICO?.startsWith('http://localhost'));
}

function esDeUnaRedPrivada(rango: string): boolean {
  const [ip = '', bits] = rango.split('/');
  return REDES_PRIVADAS.some(([red, bitsDeLaRed]) => {
    if (isIPv6(ip) !== isIPv6(red) || Number(bits) < bitsDeLaRed) return false;
    const familia = isIPv6(red) ? 'ipv6' : 'ipv4';
    const direcciones = new BlockList();
    direcciones.addSubnet(red, bitsDeLaRed, familia);
    return direcciones.check(ip, familia);
  });
}

function sonDistintas(valores: unknown[]): boolean {
  return new Set(valores).size === valores.length;
}

function esUnOrigenSeguro(valor: string): boolean {
  const direccion = URL.parse(valor);
  if (!direccion || direccion.origin !== valor) return false;
  return direccion.protocol === 'https:' || direccion.hostname === 'localhost';
}

function estaBienEscapado(texto: string): boolean {
  try {
    decodeURIComponent(texto);
    return true;
  } catch {
    return false;
  }
}

function describirServidorDeCorreo(direccion: URL): ServidorDeCorreo {
  const { hostname, port, username, password } = direccion;
  const conTls = direccion.protocol === 'smtps:';
  return {
    servidor: hostname,
    puerto: Number(port) || (conTls ? PUERTO_CON_TLS : PUERTO_CON_STARTTLS),
    conTls,
    exigirStartTls: !conTls && !ESTE_EQUIPO.includes(hostname),
    ...(username && {
      credenciales: { user: decodeURIComponent(username), pass: decodeURIComponent(password) },
    }),
  };
}

function describirProblema(nombre: string, valor: string | undefined): string {
  if (valor) return `${nombre} no es válida${PORQUES[nombre] ?? ''}.`;
  return `Falta ${nombre}${ACLARACIONES[nombre] ?? ''}.`;
}
