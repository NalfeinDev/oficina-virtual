import { Secret, TOTP } from 'otpauth';

const INTERVALOS_DE_DESFASE = 1;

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

export function crearTotp(secreto: string): TOTP {
  return new TOTP({
    secret: Secret.fromBase32(secreto),
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
  });
}
