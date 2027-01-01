import { OrthographicCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { VistaDeLaOficina } from '../camara/vista';
import { LUGARES_CON_ROTULO } from './lugares-con-rotulo';
import { asomaEnLaVentana, cabeALaVista, situarRotulo } from './posicion-de-rotulo';

const VENTANA = { width: 1440, height: 900 };

const SIN_BARRA = { ancho: 0, alto: 0 };
const BARRA = { ancho: 304, alto: 80 };

describe('asomarse a la ventana, en ordenador', () => {
  it.each([
    [0, 450, true],
    [-81, 450, true],
    [-82, 450, false],
    [1521, 450, true],
    [1522, 450, false],
    [700, 0, false],
    [700, 1, true],
    [700, 939, true],
    [700, 940, false],
  ])('un rótulo completo en %i, %i: %s', (x, y, asoma) => {
    expect(asomaEnLaVentana({ x, y }, 'completo', VENTANA)).toBe(asoma);
  });
});

describe('caber a la vista, en el móvil', () => {
  it.each([
    [82, 450, true],
    [81, 450, false],
    [1358, 450, true],
    [1359, 450, false],
    [700, 40, true],
    [700, 39, false],
    [700, 900, true],
    [700, 901, false],
  ])('un rótulo completo en %i, %i: %s', (x, y, cabe) => {
    expect(cabeALaVista({ x, y }, 'completo', VENTANA, SIN_BARRA)).toBe(cabe);
  });

  it.each([
    [385, 119, false],
    [386, 119, true],
    [385, 120, true],
  ])('con la barra arriba, en %i, %i: %s', (x, y, cabe) => {
    expect(cabeALaVista({ x, y }, 'completo', VENTANA, BARRA)).toBe(cabe);
  });
});

it('con la oficina completa, todos caen dentro de la ventana', () => {
  const camara = new OrthographicCamera(-720, 720, 450, -450, 0.1, 1000);
  const vista = new VistaDeLaOficina();
  vista.adaptarALaVentana(VENTANA);
  vista.colocar(camara);
  camara.updateMatrixWorld();
  const enPantalla = new Vector3();

  for (const lugar of LUGARES_CON_ROTULO) {
    expect(situarRotulo(enPantalla, lugar, camara, VENTANA)).toBeDefined();
    expect(enPantalla.x).toBeGreaterThan(0);
    expect(enPantalla.x).toBeLessThan(VENTANA.width);
  }
});
