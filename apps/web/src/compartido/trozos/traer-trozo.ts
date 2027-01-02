import { recargarUnaVez } from './recargar-una-vez';
import { mirarLaVersionPublicada } from './version-publicada';

type Motivo = 'sinConexion' | 'versionNueva';

export class TrozoSinTraer extends Error {
  override readonly name = 'TrozoSinTraer';
  readonly motivo: Motivo;
  readonly olvidar: () => void;

  constructor(motivo: Motivo, olvidar: () => void, opciones: ErrorOptions) {
    super(motivo, opciones);
    this.motivo = motivo;
    this.olvidar = olvidar;
  }
}

export async function traerTrozo<T>(importar: () => Promise<T>, olvidar: () => void): Promise<T> {
  try {
    return await importar();
  } catch (error) {
    const version = await mirarLaVersionPublicada();
    if (version === 'sinConexion') {
      throw new TrozoSinTraer('sinConexion', olvidar, { cause: error });
    }
    if (version === 'laMisma') return repetir(importar);
    if (recargarUnaVez()) return esperarALaRecarga();
    throw new TrozoSinTraer('versionNueva', olvidar, { cause: error });
  }
}

async function repetir<T>(importar: () => Promise<T>): Promise<T> {
  try {
    return await importar();
  } catch (error) {
    if (recargarUnaVez()) return esperarALaRecarga();
    throw error;
  }
}

function esperarALaRecarga(): Promise<never> {
  return new Promise(() => {});
}
