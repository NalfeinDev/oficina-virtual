import { describe, expect, it } from 'vitest';

import { calcularZoomCompleto } from '../camara/encaje';
import {
  ALTO_MAXIMO_SOBRE_LA_PLATAFORMA,
  ANCHO_DE_PASILLO,
  ELEVACION_DE_LA_CAMARA,
  FONDO_DE_ZONA_COMUN,
  LADO_DE_ZONA,
} from '../configuracion/medidas';
import { calcularSeparacion, cabeEnLaZona, elegirFormato, FORMATOS } from './formato-de-rotulo';

const VENTANAS = [
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [2560, 1440],
  [700, 900],
  [560, 800],
] as const;

describe.each(VENTANAS)('rótulos en %i × %i', (width, height) => {
  const zoom = calcularZoomCompleto({ width, height });

  it.each([
    ['departamento', true, LADO_DE_ZONA],
    ['zona común', false, FONDO_DE_ZONA_COMUN],
  ])('el de %s cabe en su sitio sin llegar a lo de delante', (_tipo, esDepartamento, lado) => {
    const formato = elegirFormato(esDepartamento, zoom);
    if (!formato) return;
    const hastaLaZonaDeDelante = ANCHO_DE_PASILLO * Math.SQRT2 * Math.sin(ELEVACION_DE_LA_CAMARA);
    const loQueAsoma =
      ALTO_MAXIMO_SOBRE_LA_PLATAFORMA * Math.cos(ELEVACION_DE_LA_CAMARA) - hastaLaZonaDeDelante;

    expect(cabeEnLaZona(FORMATOS[formato], lado, zoom)).toBe(true);
    expect(calcularSeparacion(formato, zoom)).toBeGreaterThanOrEqual(loQueAsoma * zoom);
  });
});

it('en un portátil salen todos y en una ventana estrecha, solo los nombres cortos', () => {
  const portatil = calcularZoomCompleto({ width: 1280, height: 720 });
  const estrecha = calcularZoomCompleto({ width: 700, height: 900 });

  expect(elegirFormato(true, portatil)).toBe('completo');
  expect(elegirFormato(false, portatil)).toBe('discreto');
  expect(elegirFormato(true, estrecha)).toBe('corto');
  expect(elegirFormato(false, estrecha)).toBeUndefined();
});
