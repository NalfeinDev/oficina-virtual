import {
  type DispositivosDeConfianza,
  esquemaDispositivosDeConfianza,
  esquemaSesionesAbiertas,
  type SesionesAbiertas,
} from '@oficina/contratos/acceso/accesos-abiertos';
import type { CambiarContrasena } from '@oficina/contratos/acceso/cuenta';

import { enviar, pedir } from '../../compartido/api/cliente';
import { tieneCodigo } from '../../compartido/api/error-de-api';

export function pedirSesiones(pagina: number, signal: AbortSignal): Promise<SesionesAbiertas> {
  return pedir(`/acceso/sesiones?pagina=${pagina}`, { esquema: esquemaSesionesAbiertas, signal });
}

export function pedirDispositivos(
  pagina: number,
  signal: AbortSignal,
): Promise<DispositivosDeConfianza> {
  return pedir(`/acceso/dispositivos?pagina=${pagina}`, {
    esquema: esquemaDispositivosDeConfianza,
    signal,
  });
}

export function cambiarContrasena(cuerpo: CambiarContrasena): Promise<void> {
  return enviar('/acceso/contrasena', { metodo: 'PUT', cuerpo });
}

export function cerrarSesion(id: string): Promise<void> {
  return quitar(`/acceso/sesiones/${id}`);
}

export function cerrarLasDemas(): Promise<void> {
  return enviar('/acceso/sesiones', { metodo: 'DELETE' });
}

export function olvidarDispositivo(id: string): Promise<void> {
  return quitar(`/acceso/dispositivos/${id}`);
}

async function quitar(ruta: `/${string}`): Promise<void> {
  try {
    await enviar(ruta, { metodo: 'DELETE' });
  } catch (error) {
    if (!tieneCodigo(error, 'NO_ENCONTRADO')) throw error;
  }
}
