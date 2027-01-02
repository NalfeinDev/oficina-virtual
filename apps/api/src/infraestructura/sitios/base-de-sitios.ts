import { type CityResponse, Reader } from 'mmdb-lib';

export const ARCHIVO_DE_SITIOS = new URL('../../../datos/sitios.mmdb', import.meta.url);

const TIPO_DE_BASE = 'DBIP-City-Lite';

export function abrirBaseDeSitios(contenido: Buffer): Reader<CityResponse> {
  const lector = new Reader<CityResponse>(contenido);
  const { databaseType } = lector.metadata;
  if (databaseType !== TIPO_DE_BASE) throw new Error(`No es la base de sitios: ${databaseType}`);
  return lector;
}
