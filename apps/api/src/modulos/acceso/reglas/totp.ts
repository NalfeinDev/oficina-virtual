import type { SecretoNuevo } from '@oficina/contratos/acceso/segundo-factor';
import { Secret, TOTP } from 'otpauth';

const INTERVALOS_DE_DESFASE = 1;
const BYTES_DEL_SECRETO = 20;
const SEGUNDOS_DE_UN_INTERVALO = 30;
const MS_DE_UN_INTERVALO = SEGUNDOS_DE_UN_INTERVALO * 1000;

interface DestinoDelSecreto {
  issuer?: string;
  label?: string;
}

interface CodigoRecibido {
  codigo: string;
  secreto: string;
  ultimoIntervalo: bigint | null;
}

export function buscarIntervalo(
  { codigo, secreto, ultimoIntervalo }: CodigoRecibido,
  ahora: Date,
): bigint | undefined {
  const timestamp = ahora.getTime();
  const totp = crearTotp(secreto);
  const desfase = totp.validate({
    token: codigo,
    timestamp,
    window: INTERVALOS_DE_DESFASE,
    afterCounter: ultimoIntervalo === null ? null : Number(ultimoIntervalo),
  });
  return desfase === null ? undefined : BigInt(totp.counter({ timestamp }) + desfase);
}

export function esElUltimoUsado({ codigo, secreto, ultimoIntervalo }: CodigoRecibido): boolean {
  if (ultimoIntervalo === null) return false;
  const timestamp = Number(ultimoIntervalo) * MS_DE_UN_INTERVALO;
  return crearTotp(secreto).validate({ token: codigo, timestamp, window: 0 }) !== null;
}

export function crearSecretoTotp(): string {
  return new Secret({ size: BYTES_DEL_SECRETO }).base32;
}

export function presentarSecretoTotp(
  secreto: string,
  correo: string,
  origenPublico: string,
): SecretoNuevo {
  const issuer = new URL(origenPublico).hostname;
  return { secreto, direccion: crearTotp(secreto, { issuer, label: correo }).toString() };
}

export function crearTotp(secreto: string, destino: DestinoDelSecreto = {}): TOTP {
  return new TOTP({
    ...destino,
    secret: Secret.fromBase32(secreto),
    algorithm: 'SHA1',
    digits: 6,
    period: SEGUNDOS_DE_UN_INTERVALO,
  });
}
