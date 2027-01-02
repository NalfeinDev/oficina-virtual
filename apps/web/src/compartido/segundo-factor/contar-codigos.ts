import { CODIGOS_DE_RECUPERACION } from '@oficina/contratos/acceso/segundo-factor';

const QUEDAN_POCOS = 3;

export function quedanPocosCodigos(quedan: number): boolean {
  return quedan <= QUEDAN_POCOS;
}

export function contarLosQueQuedan(quedan: number): string {
  const verbo = quedan === 1 ? 'Te queda' : 'Te quedan';
  const solo = quedanPocosCodigos(quedan) ? ' solo' : '';
  return `${verbo}${solo} ${quedan} de ${CODIGOS_DE_RECUPERACION}`;
}

export function contarCodigos(quedan: number): string {
  if (quedan === 0) return 'No te queda ningún código de recuperación.';
  return `${contarLosQueQuedan(quedan)}.`;
}
