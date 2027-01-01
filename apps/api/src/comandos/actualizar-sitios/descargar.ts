const MS_DE_ESPERA = 5 * 60_000;

export function pedir(direccion: string): Promise<Response> {
  return fetch(direccion, { redirect: 'error', signal: AbortSignal.timeout(MS_DE_ESPERA) });
}

export async function leerConTope(respuesta: Response, bytesComoMucho: number): Promise<Buffer> {
  exigirQueCabe(Number(respuesta.headers.get('content-length')), bytesComoMucho);
  const trozos: Uint8Array[] = [];
  let bytes = 0;
  for await (const trozo of respuesta.body ?? []) {
    bytes += trozo.byteLength;
    exigirQueCabe(bytes, bytesComoMucho);
    trozos.push(trozo);
  }
  return Buffer.concat(trozos);
}

function exigirQueCabe(bytes: number, bytesComoMucho: number): void {
  if (bytes > bytesComoMucho) throw new RangeError('La descarga es demasiado grande');
}
