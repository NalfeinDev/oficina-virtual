import type { Llavero } from '../../../configuracion/entorno.js';
import {
  cifrar,
  type DatoCifrado,
  descifrar,
  type LugarDelDato,
} from '../../../infraestructura/cifrado/cifrar-campo.js';

export function guardarSecretoTotp(
  usuariaId: string,
  secreto: string,
  llavero: Llavero,
): DatoCifrado {
  return cifrar(secreto, lugarDelSecreto(usuariaId), llavero);
}

export function leerSecretoTotp(usuariaId: string, dato: DatoCifrado, llavero: Llavero): string {
  return descifrar(dato, lugarDelSecreto(usuariaId), llavero);
}

function lugarDelSecreto(usuariaId: string): LugarDelDato {
  return { tabla: 'usuarias', campo: 'totp_cifrado', registroId: usuariaId, usuariaId };
}
