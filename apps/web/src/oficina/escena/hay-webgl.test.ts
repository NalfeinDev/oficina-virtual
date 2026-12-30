import { expect, it, vi } from 'vitest';

import { simularWebGL } from '../../pruebas/simular-webgl';
import { hayWebGL } from './hay-webgl';

it('si hay WebGL lo dice y suelta el contexto que ha usado para mirarlo', () => {
  const loseContext = vi.fn<() => void>();
  simularWebGL({ getExtension: () => ({ loseContext }) });

  expect(hayWebGL()).toBe(true);
  expect(loseContext).toHaveBeenCalledOnce();
});
