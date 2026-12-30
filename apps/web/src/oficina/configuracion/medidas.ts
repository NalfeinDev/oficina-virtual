/** Medidas de la oficina. 1 unidad equivale a 1 metro. */
export const LADO_DE_ZONA = 7;
export const DISTANCIA_ENTRE_CENTROS = 9;
export const ZONAS_POR_LADO = 3;

/** Lo que asoma el suelo de madera por fuera de las zonas. */
const BORDE_DEL_SUELO = 0.5;

export const LADO_DEL_SUELO =
  DISTANCIA_ENTRE_CENTROS * (ZONAS_POR_LADO - 1) + LADO_DE_ZONA + BORDE_DEL_SUELO * 2;

export const ALTO_DEL_SUELO = 0.2;
export const ALTO_DE_PLATAFORMA = 0.35;
export const RADIO_DE_ESQUINA = 0.8;
