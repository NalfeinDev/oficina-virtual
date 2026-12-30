import { describe, expect, it } from 'vitest';

import { calcularZoomCompleto } from '../camara/encaje';
import {
  ALTO_MAXIMO_SOBRE_LA_PLATAFORMA,
  DISTANCIA_ENTRE_CENTROS,
  ELEVACION_DE_LA_CAMARA,
  LADO_DE_ZONA,
} from '../configuracion/medidas';
import { cabeEnLaZona, elegirFormato, FORMATOS } from './formato-de-rotulo';

const VENTANAS = [
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [2560, 1440],
  [700, 900],
  [480, 800],
] as const;

describe('formato de los rótulos', () => {
  it.each(VENTANAS)('en %i × %i cabe dentro de su zona', (width, height) => {
    const zoom = calcularZoomCompleto({ width, height });

    expect(cabeEnLaZona(FORMATOS[elegirFormato(zoom)], zoom)).toBe(true);
  });

  it.each(VENTANAS)('en %i × %i no llega a lo que asoma de la zona de delante', (width, height) => {
    const zoom = calcularZoomCompleto({ width, height });
    const hastaLaZonaDeDelante =
      (DISTANCIA_ENTRE_CENTROS - LADO_DE_ZONA) * Math.SQRT2 * Math.sin(ELEVACION_DE_LA_CAMARA);
    const loQueAsoma =
      ALTO_MAXIMO_SOBRE_LA_PLATAFORMA * Math.cos(ELEVACION_DE_LA_CAMARA) - hastaLaZonaDeDelante;

    expect(FORMATOS[elegirFormato(zoom)].separacionDeLaPunta).toBeGreaterThan(loQueAsoma * zoom);
  });

  it('en un portátil sale el nombre completo y en una ventana estrecha, el corto', () => {
    expect(elegirFormato(calcularZoomCompleto({ width: 1280, height: 720 }))).toBe('completo');
    expect(elegirFormato(calcularZoomCompleto({ width: 700, height: 900 }))).toBe('corto');
  });
});
