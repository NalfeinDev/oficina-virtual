import type { Llavero } from '../../../configuracion/entorno.js';
import {
  cifrar,
  type DatoCifrado,
  descifrar,
  type LugarDelDato,
} from '../../../infraestructura/cifrado/cifrar-campo.js';
import type { Paso } from '../decoradores/paso.js';

const CAMPO = 'totp_cifrado';

export function lugarEnLaCuenta(usuariaId: string): LugarDelDato {
  return { tabla: 'usuarias', campo: CAMPO, registroId: usuariaId, usuariaId };
}

export function lugarEnElPaso({ id, usuariaId }: Paso): LugarDelDato {
  return { tabla: 'accesos_pendientes', campo: CAMPO, registroId: id, usuariaId };
}

export function guardarSecretoTotp(
  lugar: LugarDelDato,
  secreto: string,
  llavero: Llavero,
): DatoCifrado {
  return cifrar(secreto, lugar, llavero);
}

export function leerSecretoTotp(lugar: LugarDelDato, dato: DatoCifrado, llavero: Llavero): string {
  return descifrar(dato, lugar, llavero);
}
