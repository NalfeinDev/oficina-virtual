import type { DatoCifrado } from '../../../infraestructura/cifrado/cifrar-campo.js';
import type { ContrasenaGuardada } from './cuenta-activa.js';

interface ContenidoDelPaso {
  enlaceId: string | null;
  contrasenaHash: string | null;
  pimientaVersion: number | null;
  totpCifrado: DatoCifrado | null;
}

export interface AltaPreparada extends ContrasenaGuardada {
  enlaceId: string;
  totpCifrado: DatoCifrado;
}

export function leerAltaPreparada(contenido: ContenidoDelPaso): AltaPreparada | undefined {
  const { enlaceId, contrasenaHash, pimientaVersion, totpCifrado } = contenido;
  if (!enlaceId || !contrasenaHash || !pimientaVersion || !totpCifrado) return undefined;
  return { enlaceId, contrasenaHash, pimientaVersion, totpCifrado };
}
