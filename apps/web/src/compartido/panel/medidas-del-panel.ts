export const MEDIDAS_DEL_PANEL = {
  anchoParaIrAlLado: 900,
  ancho: 384,
  altoMaximo: 260,
  parteMaximaDelAlto: 0.4,
};
const MARGENES = 32;

export interface HuecoDelPanel {
  derecha: number;
  abajo: number;
}

export function calcularHuecoDelPanel(ventana: { width: number; height: number }): HuecoDelPanel {
  const { anchoParaIrAlLado, ancho, altoMaximo, parteMaximaDelAlto } = MEDIDAS_DEL_PANEL;
  if (ventana.width >= anchoParaIrAlLado) return { derecha: ancho + MARGENES, abajo: 0 };
  const alto = Math.min(altoMaximo, ventana.height * parteMaximaDelAlto);
  return { derecha: 0, abajo: alto + MARGENES };
}
