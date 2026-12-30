import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  COLORES_DE_PRUEBA,
  ponerColoresDelTema,
  quitarColoresDelTema,
} from '../../pruebas/colores-de-prueba';
import { leerColoresDeLaEscena, suavizarColor } from './colores';

describe('leerColoresDeLaEscena', () => {
  beforeEach(ponerColoresDelTema);
  afterEach(quitarColoresDelTema);

  it('da a cada departamento su color', () => {
    expect(leerColoresDeLaEscena()).toEqual(COLORES_DE_PRUEBA);
  });

  it.each(['', 'oklch(0.7 0.1 200)', '#fff'])('falla si un color es "%s"', (color) => {
    document.documentElement.style.setProperty('--color-departamento-salud', color);

    expect(() => leerColoresDeLaEscena()).toThrow('salud');
  });
});

describe('suavizarColor', () => {
  it.each(Object.values(COLORES_DE_PRUEBA.zonas))('aclara %s sin llegar a blanco', (color) => {
    const suave = suavizarColor(color);

    expect(suave).toMatch(/^#[\da-f]{6}$/);
    for (const canal of [1, 3, 5]) {
      const [antes, despues] = [color, suave].map((c) => parseInt(c.slice(canal, canal + 2), 16));
      expect(despues).toBeGreaterThan(antes ?? 255);
      expect(despues).toBeLessThan(255);
    }
  });
});
