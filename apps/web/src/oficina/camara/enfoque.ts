import type { HuecoDelPanel } from '../../compartido/panel/medidas-del-panel';
import {
  ALTO_MAXIMO_SOBRE_LA_PLATAFORMA,
  CENTRO_DEL_SUELO,
  ELEVACION_DE_LA_CAMARA,
  LADO_DE_ZONA,
} from '../configuracion/medidas';
import { ALTURA_DE_LA_MIRADA, calcularZoomCompleto, type Tamanio } from './encaje';
import { calcularLibertad, MITAD_DEL_SUELO } from './limites';
import { llevarAlSuelo, type PuntoDelSuelo } from './suelo';

const MARGEN_EN_METROS = 1.6;

const DIAGONAL_DE_ZONA = LADO_DE_ZONA * Math.SQRT2;
const ANCHO_VISIBLE = DIAGONAL_DE_ZONA + MARGEN_EN_METROS;
const ALTO_VISIBLE =
  DIAGONAL_DE_ZONA * Math.sin(ELEVACION_DE_LA_CAMARA) +
  ALTO_MAXIMO_SOBRE_LA_PLATAFORMA * Math.cos(ELEVACION_DE_LA_CAMARA) +
  MARGEN_EN_METROS;
const DE_LA_MIRADA_AL_MEDIO_DE_LA_ZONA =
  (ALTO_MAXIMO_SOBRE_LA_PLATAFORMA / 2 - ALTURA_DE_LA_MIRADA) * Math.cos(ELEVACION_DE_LA_CAMARA);

export function calcularEnfoque(
  centroDeZona: PuntoDelSuelo,
  { width, height }: Tamanio,
  { derecha, abajo }: HuecoDelPanel,
  giro: number,
) {
  const zoom = Math.min((width - derecha) / ANCHO_VISIBLE, (height - abajo) / ALTO_VISIBLE);
  const desdeElCentroDelHueco = {
    x: -derecha / 2 / zoom,
    y: DE_LA_MIRADA_AL_MEDIO_DE_LA_ZONA - abajo / 2 / zoom,
  };
  const enElSuelo = llevarAlSuelo(desdeElCentroDelHueco, giro);
  return { x: centroDeZona.x - enElSuelo.x, z: centroDeZona.z - enElSuelo.z, zoom };
}

export function calcularAlcanceHasta(
  { x, z, zoom }: ReturnType<typeof calcularEnfoque>,
  tamanio: Tamanio,
): PuntoDelSuelo {
  const libertad = calcularLibertad(zoom, calcularZoomCompleto(tamanio));
  return {
    x: Math.max(MITAD_DEL_SUELO.x, Math.abs(x - CENTRO_DEL_SUELO.x) / libertad),
    z: Math.max(MITAD_DEL_SUELO.z, Math.abs(z - CENTRO_DEL_SUELO.z) / libertad),
  };
}
