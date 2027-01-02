const PROGRAMA = 'script[type="module"][src]';
const MS_DE_ESPERA = 8_000;

export type EstadoDeLaVersion = 'sinConexion' | 'laMisma' | 'otra';

export function leerProgramaEnMarcha(): string {
  return document.querySelector(PROGRAMA)?.getAttribute('src') ?? '';
}

export async function mirarLaVersionPublicada(): Promise<EstadoDeLaVersion> {
  try {
    const respuesta = await fetch('/', {
      cache: 'no-store',
      signal: AbortSignal.timeout(MS_DE_ESPERA),
    });
    if (!respuesta.ok) return 'sinConexion';
    return (await respuesta.text()).includes(leerProgramaEnMarcha()) ? 'laMisma' : 'otra';
  } catch {
    return 'sinConexion';
  }
}
