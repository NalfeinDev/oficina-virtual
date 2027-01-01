import type { CambiarContrasena, ConfirmarSegundoFactor } from '@oficina/contratos/acceso/cuenta';
import {
  type CodigosDeRecuperacion,
  esquemaCodigosDeRecuperacion,
  esquemaSecretoNuevo,
  type SecretoNuevo,
} from '@oficina/contratos/acceso/segundo-factor';

import { enviar, pedir } from '../../compartido/api/cliente';

export function cambiarContrasena(cuerpo: CambiarContrasena): Promise<void> {
  return enviar('/acceso/contrasena', { metodo: 'PUT', cuerpo });
}

export function empezarCambioDeMovil(): Promise<SecretoNuevo> {
  return pedir('/acceso/segundo-factor', { metodo: 'POST', esquema: esquemaSecretoNuevo });
}

export function confirmarMovil(cuerpo: ConfirmarSegundoFactor): Promise<CodigosDeRecuperacion> {
  return pedir('/acceso/segundo-factor/confirmar', {
    metodo: 'POST',
    cuerpo,
    esquema: esquemaCodigosDeRecuperacion,
  });
}

export function crearCodigos(): Promise<CodigosDeRecuperacion> {
  return pedir('/acceso/codigos-recuperacion', {
    metodo: 'POST',
    esquema: esquemaCodigosDeRecuperacion,
  });
}
