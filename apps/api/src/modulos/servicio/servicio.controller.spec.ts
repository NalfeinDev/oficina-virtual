import { expect, it } from 'vitest';

import { ServicioController } from './servicio.controller.js';

it('responde que el servicio está bien', () => {
  expect(new ServicioController().consultarEstado()).toEqual({ estado: 'bien' });
});
