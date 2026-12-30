/** Medidas de la oficina. 1 unidad equivale a 1 metro. */
export const LADO_DE_ZONA = 7;
export const DISTANCIA_ENTRE_CENTROS = 9;
export const ZONAS_POR_LADO = 3;

export const ALTO_DEL_SUELO = 0.2;
export const ALTO_DE_PLATAFORMA = 0.175;
export const RADIO_DE_ESQUINA = 0.8;

/** Nada en la oficina pasa de aquí, contando desde lo alto de la plataforma. */
export const ALTO_MAXIMO = 2.2;
export const GROSOR_DE_PARED = 0.12;
export const ALTO_DE_PERSONAJE = 1.4;

/** Ángulo de la cámara sobre el horizonte. */
export const ELEVACION_DE_LA_CAMARA = Math.PI / 6;

/** Madera que se ve alrededor de las zonas, igual por los cuatro lados. */
export const MARGEN_VISIBLE = 1;

/** Con la cámara en la esquina, cada plataforma tapa esta franja del suelo que tiene detrás. */
const FRANJA_TAPADA = ALTO_DE_PLATAFORMA / Math.tan(ELEVACION_DE_LA_CAMARA) / Math.SQRT2;

/** Del centro de la oficina al borde de las zonas de fuera. */
export const BORDE_DE_LAS_ZONAS =
  (DISTANCIA_ENTRE_CENTROS * (ZONAS_POR_LADO - 1) + LADO_DE_ZONA) / 2;

/** El suelo va de `FONDO` a `FRENTE` en los dos ejes; por el fondo sobresale algo más. */
export const FONDO_DEL_SUELO = -(BORDE_DE_LAS_ZONAS + MARGEN_VISIBLE + FRANJA_TAPADA);
export const FRENTE_DEL_SUELO = BORDE_DE_LAS_ZONAS + MARGEN_VISIBLE;
