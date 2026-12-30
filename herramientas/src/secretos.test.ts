import { describe, expect, it } from 'vitest';

import { argumentosDeDocker } from './secretos.ts';

describe('argumentosDeDocker', () => {
  it('antes del commit mira solo lo preparado; en el historial, todas las ramas', () => {
    expect(argumentosDeDocker('lo preparado para el commit', '/repo')).toContain('--staged');
    expect(argumentosDeDocker('todo el historial', '/repo')).toContain('--log-opts=--all');
  });

  it('nunca enseña el secreto encontrado ni deja escribir en el repositorio', () => {
    const argumentos = argumentosDeDocker('todo el historial', '/repo');

    expect(argumentos).toContain('--redact');
    expect(argumentos).toContain('--volume=/repo:/repo:ro');
    expect(argumentos).toContain('--network=none');
  });
});
