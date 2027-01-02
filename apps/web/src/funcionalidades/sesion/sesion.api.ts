import { esquemaSesionActual, type SesionActual } from '@oficina/contratos/acceso/sesion';

import { enviar, pedir } from '../../compartido/api/cliente';
import { faltaLaSesion } from '../../compartido/api/recuperar-la-sesion';

export function pedirSesion(signal: AbortSignal): Promise<SesionActual> {
  return pedir('/acceso/sesion', { esquema: esquemaSesionActual, signal });
}

export function comprobarLaSesion(): Promise<SesionActual> {
  return pedir('/acceso/sesion', { esquema: esquemaSesionActual, sinRecuperarLaSesion: true });
}

export function mirarSiSigueAbierta(): Promise<void> {
  return enviar('/acceso/sesion/sigue-abierta', { sinRecuperarLaSesion: true });
}

export async function salir(): Promise<void> {
  try {
    await enviar('/acceso/salir', { metodo: 'POST', sinRecuperarLaSesion: true });
  } catch (error) {
    if (!faltaLaSesion(error)) throw error;
  }
}
