import { esquemaDepartamento } from '@oficina/contratos/departamentos/departamento';
import type { To } from 'react-router';
import { z } from 'zod';

const PARAMETRO = 'volver';
const OFICINA = '/';
const PAGINAS = [
  '/calendario',
  '/configuracion',
  '/configuracion/contrasena',
  '/configuracion/movil',
  '/configuracion/codigos',
];
const UN_ACCESO = '/configuracion/accesos/';

export function leerDireccionDeVuelta(parametros: URLSearchParams): string {
  const destino = parametros.get(PARAMETRO) ?? '';
  return esDeLaOficina(destino) ? destino : OFICINA;
}

export function escribirDireccionDeVuelta(direccion: string): string {
  return direccion === OFICINA ? '' : `?${new URLSearchParams({ [PARAMETRO]: direccion })}`;
}

export function prepararSesionCaducada(direccion: string): To {
  return { pathname: '/sesion-caducada', search: escribirDireccionDeVuelta(direccion) };
}

function esDeLaOficina(destino: string): boolean {
  if (PAGINAS.includes(destino)) return true;
  if (destino.startsWith(UN_ACCESO)) {
    return z.uuid().safeParse(destino.slice(UN_ACCESO.length)).success;
  }
  return destino.startsWith('/') && esquemaDepartamento.safeParse(destino.slice(1)).success;
}
