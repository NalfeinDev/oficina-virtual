import { esquemaSesionActual, type SesionActual } from '@oficina/contratos/acceso/sesion';

import { pedir } from '../../compartido/api/cliente';

export function pedirSesion(signal: AbortSignal): Promise<SesionActual> {
  return pedir('/acceso/sesion', { esquema: esquemaSesionActual, signal });
}
