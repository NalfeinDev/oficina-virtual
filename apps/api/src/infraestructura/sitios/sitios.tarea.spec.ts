import { expect, it, vi } from 'vitest';

import { SitiosService } from './sitios.service.js';
import { SitiosTarea } from './sitios.tarea.js';

it('lee la base al arrancar, sin hacer esperar, y cada día', async () => {
  const sitios = new SitiosService();
  const releer = vi.spyOn(sitios, 'releer').mockResolvedValue();
  const tarea = new SitiosTarea(sitios);

  expect(tarea.onApplicationBootstrap()).toBeUndefined();
  await tarea.releerCadaDia();

  expect(releer).toHaveBeenCalledTimes(2);
});
