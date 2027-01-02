import { Secret, TOTP } from 'otpauth';

const MS_DE_UN_CODIGO = 30_000;

export function calcularCodigo(secreto: string): string {
  return generar(secreto, Date.now());
}

export function calcularCodigoSiguiente(secreto: string): string {
  return generar(secreto, Date.now() + MS_DE_UN_CODIGO);
}

function generar(secreto: string, timestamp: number): string {
  return new TOTP({ secret: Secret.fromBase32(secreto) }).generate({ timestamp });
}
