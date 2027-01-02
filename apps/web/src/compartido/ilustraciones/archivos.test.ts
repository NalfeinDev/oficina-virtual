import { expect, it } from 'vitest';

import { buscarArchivo } from './archivos';

it('si falta una ilustración, dice cuál', () => {
  expect(() => buscarArchivo('retratos/nadie-96.webp')).toThrow('retratos/nadie-96.webp');
});
