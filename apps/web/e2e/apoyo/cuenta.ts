import {
  esquemaCodigosDeRecuperacion,
  esquemaSecretoNuevo,
} from '@oficina/contratos/acceso/segundo-factor';

import { calcularCodigo } from './codigos.js';
import { CONTRASENA } from './datos-inventados.js';
import { pedirEnlaceDeAlta } from './enlace-de-alta.js';
import { URL_API, URL_WEB } from './puertos.js';

export const COOKIE_DE_SESION = '__Host-sesion';
const COOKIE_DEL_PASO = '__Host-paso';

export interface Cuenta {
  secreto: string;
  codigos: string[];
  sesion: string;
}

let ultimaCuenta: Cuenta | undefined;

export async function crearCuenta(): Promise<Cuenta> {
  const secretoDelEnlace = new URL(await pedirEnlaceDeAlta()).hash.slice(1);
  const abierta = await enviar('/alta/abrir', { secreto: secretoDelEnlace });
  const paso = `${COOKIE_DEL_PASO}=${leerCookie(abierta, COOKIE_DEL_PASO)}`;
  const elegida = await enviar('/alta/contrasena', { contrasena: CONTRASENA }, paso);
  const { secreto } = esquemaSecretoNuevo.parse(await elegida.json());
  const terminada = await enviar('/alta/terminar', { codigo: calcularCodigo(secreto) }, paso);
  const { codigos } = esquemaCodigosDeRecuperacion.parse(await terminada.json());

  ultimaCuenta = { secreto, codigos, sesion: leerCookie(terminada, COOKIE_DE_SESION) };
  return ultimaCuenta;
}

export async function reutilizarOCrearCuenta(): Promise<Cuenta> {
  if (ultimaCuenta && (await sigueAbierta(ultimaCuenta))) return ultimaCuenta;
  return crearCuenta();
}

export function prepararCookieDeSesion({ sesion }: Cuenta) {
  return {
    name: COOKIE_DE_SESION,
    value: sesion,
    domain: 'localhost',
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'Lax',
  } as const;
}

async function sigueAbierta({ sesion }: Cuenta): Promise<boolean> {
  const headers = { cookie: `${COOKIE_DE_SESION}=${sesion}` };
  return (await fetch(`${URL_API}/acceso/sesion`, { headers })).ok;
}

async function enviar(ruta: string, cuerpo: unknown, cookie = ''): Promise<Response> {
  const respuesta = await fetch(`${URL_API}/acceso${ruta}`, {
    method: 'POST',
    headers: { origin: URL_WEB, 'content-type': 'application/json', cookie },
    body: JSON.stringify(cuerpo),
  });
  if (!respuesta.ok) throw new Error(`${ruta} ha respondido ${respuesta.status}`);
  return respuesta;
}

function leerCookie(respuesta: Response, nombre: string): string {
  const linea = respuesta.headers.getSetCookie().find((texto) => texto.startsWith(`${nombre}=`));
  if (!linea) throw new Error(`La API no ha enviado la cookie ${nombre}`);
  return linea
    .slice(nombre.length + 1)
    .split(';', 1)
    .join('');
}
