import { describe, expect, it } from 'vitest';

import { esquemaEstadoServicio } from './estado-servicio.js';

describe('esquemaEstadoServicio', () => {
  it('acepta un servicio que funciona', () => {
    expect(esquemaEstadoServicio.parse({ estado: 'bien' })).toEqual({ estado: 'bien' });
  });

  it.each([
    ['una respuesta vacía', {}],
    ['un estado desconocido', { estado: 'regular' }],
    ['un estado nulo', { estado: null }],
    ['una respuesta que no es un objeto', 'bien'],
  ])('rechaza %s', (_caso, respuesta) => {
    expect(esquemaEstadoServicio.safeParse(respuesta).success).toBe(false);
  });

  it('rechaza campos de más, para no revelar detalles del servidor', () => {
    const respuesta = { estado: 'bien', version: '1.0.0' };

    expect(esquemaEstadoServicio.safeParse(respuesta).success).toBe(false);
  });
});
