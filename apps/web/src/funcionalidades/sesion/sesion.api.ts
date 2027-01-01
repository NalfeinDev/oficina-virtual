import { esquemaSesionActual, type SesionActual } from '@oficina/contratos/acceso/sesion';

import { enviar, pedir } from '../../compartido/api/cliente';
import { tieneCodigo } from '../../compartido/api/error-de-api';

export function pedirSesion(signal: AbortSignal): Promise<SesionActual> {
  return pedir('/acceso/sesion', { esquema: esquemaSesionActual, signal });
}

export async function salir(): Promise<void> {
  try {
    await enviar('/acceso/salir', { metodo: 'POST' });
  } catch (error) {
    if (!tieneCodigo(error, 'SIN_SESION')) throw error;
  }
}
