import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  COLORES_DE_PRUEBA,
  ponerColoresDelTema,
  quitarColoresDelTema,
} from '../../pruebas/colores-de-prueba';
import { leerColoresDeLaEscena } from './colores';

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
