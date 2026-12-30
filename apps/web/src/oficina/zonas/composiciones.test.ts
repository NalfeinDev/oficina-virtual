import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { Box3, Ray, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { listarCruces, medirExtremos } from '../../pruebas/geometria-de-cajas';
import {
  ALTO_DE_PERSONAJE,
  ALTO_MAXIMO_SOBRE_LA_PLATAFORMA,
  ELEVACION_DE_LA_CAMARA,
  LADO_DE_ZONA,
} from '../configuracion/medidas';
import { calcularCajaDePared, calcularCajaDePersonaje, calcularCajaDePieza } from './cajas';
import { COMPOSICIONES } from './composiciones';

const BORDE = LADO_DE_ZONA / 2;
const INICIO_DE_LA_PARTE_DELANTERA = 0.5;

describe.each(DEPARTAMENTOS)('composición de %s', (departamento) => {
  const { piezas, personaje, paredes } = COMPOSICIONES[departamento];
  const muebles = piezas.map(calcularCajaDePieza);
  const cajaDelPersonaje = calcularCajaDePersonaje(personaje);
  const cajas = [...muebles, cajaDelPersonaje, ...paredes.map(calcularCajaDePared)];

  it('tiene 5 o 6 piezas', () => {
    expect([5, 6]).toContain(piezas.length);
  });

  it('nada se sale de la zona ni pasa de la altura máxima', () => {
    for (const { x, y, z } of cajas.map(medirExtremos)) {
      expect(Math.min(x[0], z[0])).toBeGreaterThanOrEqual(-BORDE);
      expect(Math.max(x[1], z[1])).toBeLessThanOrEqual(BORDE);
      expect(y[1]).toBeLessThanOrEqual(ALTO_MAXIMO_SOBRE_LA_PLATAFORMA);
    }
  });

  it('la parte delantera queda despejada', () => {
    for (const { x, z } of cajas.map(medirExtremos)) {
      expect(Math.min(x[1], z[1])).toBeLessThanOrEqual(INICIO_DE_LA_PARTE_DELANTERA);
    }
  });

  it('ningún mueble atraviesa otro, ni una pared ni al personaje', () => {
    const cruces = listarCruces(cajas).filter(([primera]) => primera < muebles.length);

    expect(cruces).toEqual([]);
  });

  it('al personaje se le ve entero de cintura para arriba', () => {
    const { x, z } = medirExtremos(cajaDelPersonaje);
    const haciaLaCamara = new Vector3(
      Math.cos(ELEVACION_DE_LA_CAMARA) / Math.SQRT2,
      Math.sin(ELEVACION_DE_LA_CAMARA),
      Math.cos(ELEVACION_DE_LA_CAMARA) / Math.SQRT2,
    );
    const obstaculos = muebles.map((caja) => {
      const extremos = medirExtremos(caja);
      return new Box3(
        new Vector3(extremos.x[0], extremos.y[0], extremos.z[0]),
        new Vector3(extremos.x[1], extremos.y[1], extremos.z[1]),
      );
    });
    const cintura = ALTO_DE_PERSONAJE / 2;
    const puntos = [
      new Vector3(x[0], cintura, z[1]),
      new Vector3(x[1], cintura, z[1]),
      new Vector3(x[1], cintura, z[0]),
    ];

    for (const punto of puntos) {
      const mirada = new Ray(punto, haciaLaCamara);
      expect(obstaculos.some((obstaculo) => mirada.intersectsBox(obstaculo))).toBe(false);
    }
  });
});
