import {
  type AbrirAlta,
  type AltaAbierta,
  type ElegirContrasena,
  esquemaAltaAbierta,
  type TerminarAlta,
} from '@oficina/contratos/acceso/alta';
import type { Codigo } from '@oficina/contratos/acceso/codigo';
import type {
  ComprobarEnlace,
  ContrasenaOlvidada,
  Restablecer,
} from '@oficina/contratos/acceso/cuenta';
import {
  type Entrar,
  esquemaResultadoDeEntrar,
  type ResultadoDeEntrar,
} from '@oficina/contratos/acceso/entrar';
import {
  type CodigosDeRecuperacion,
  esquemaCodigosDeRecuperacion,
  esquemaSecretoNuevo,
  type SecretoNuevo,
} from '@oficina/contratos/acceso/segundo-factor';

import { enviar, pedir } from '../compartido/api/cliente';

export function enviarContrasena(cuerpo: Entrar): Promise<ResultadoDeEntrar> {
  return pedir('/acceso/entrar', { metodo: 'POST', cuerpo, esquema: esquemaResultadoDeEntrar });
}

export function enviarCodigo(cuerpo: Codigo): Promise<void> {
  return enviar('/acceso/codigo', { metodo: 'POST', cuerpo });
}

export function abrirAlta(cuerpo: AbrirAlta, signal: AbortSignal): Promise<AltaAbierta> {
  return pedir('/acceso/alta/abrir', {
    metodo: 'POST',
    cuerpo,
    signal,
    esquema: esquemaAltaAbierta,
  });
}

export function enviarContrasenaNueva(cuerpo: ElegirContrasena): Promise<SecretoNuevo> {
  return pedir('/acceso/alta/contrasena', { metodo: 'POST', cuerpo, esquema: esquemaSecretoNuevo });
}

export function enviarPrimerCodigo(cuerpo: TerminarAlta): Promise<CodigosDeRecuperacion> {
  return pedir('/acceso/alta/terminar', {
    metodo: 'POST',
    cuerpo,
    esquema: esquemaCodigosDeRecuperacion,
  });
}

export function pedirOtraContrasena(cuerpo: ContrasenaOlvidada): Promise<void> {
  return enviar('/acceso/contrasena/olvidada', { metodo: 'POST', cuerpo });
}

export function comprobarEnlace(cuerpo: ComprobarEnlace, signal: AbortSignal): Promise<void> {
  return enviar('/acceso/contrasena/comprobar-enlace', { metodo: 'POST', cuerpo, signal });
}

export function restablecerContrasena(cuerpo: Restablecer): Promise<void> {
  return enviar('/acceso/contrasena/restablecer', { metodo: 'POST', cuerpo });
}
