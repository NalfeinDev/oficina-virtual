import { OrthographicCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { VistaDeLaOficina } from '../camara/vista';
import { LUGARES_CON_ROTULO } from './lugares-con-rotulo';
import { asomaEnLaVentana, situarRotulo } from './posicion-de-rotulo';

const VENTANA = { width: 1440, height: 900 };

describe('asomarse a la ventana', () => {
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
