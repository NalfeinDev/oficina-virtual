import { expect, it } from 'vitest';

import { PaginaEstado } from '../funcionalidades/servicio/PaginaEstado';

it('React Compiler transforma los componentes', () => {
  expect(String(PaginaEstado)).toContain('react.memo_cache_sentinel');
});
