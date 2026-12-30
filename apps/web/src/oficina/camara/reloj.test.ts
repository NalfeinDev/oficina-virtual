import { expect, it } from 'vitest';

import { crearReloj } from './reloj';

it('da los segundos entre fotogramas según la hora del fotograma', () => {
  const medirSegundos = crearReloj();
  medirSegundos();

  expect(medirSegundos()).toBeCloseTo(1 / 60);
  expect(medirSegundos()).toBeCloseTo(1 / 60);
});
