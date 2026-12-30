import { expect, it } from 'vitest';

import { PaginaEstado } from '../funcionalidades/servicio/PaginaEstado';

// Si el compilador se desactiva, nada falla a la vista: solo se pierde rendimiento.
it('React Compiler transforma los componentes', () => {
  expect(String(PaginaEstado)).toContain('react.memo_cache_sentinel');
});
