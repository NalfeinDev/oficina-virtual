import { describe, expect, it, vi } from 'vitest';

import { ejecutar, RAIZ_DEL_REPOSITORIO } from './ejecutar.ts';
import { argumentosDeDocker, buscarSecretos } from './secretos.ts';

vi.mock(import('./ejecutar.ts'), async (importar) => ({
  ...(await importar()),
  ejecutar: vi.fn<typeof ejecutar>(),
}));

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

it('busca en este repositorio y devuelve lo que diga Gitleaks', async () => {
  const hallazgo = { codigo: 1, salida: 'un secreto' };
  vi.mocked(ejecutar).mockResolvedValue(hallazgo);

  expect(await buscarSecretos('todo el historial')).toBe(hallazgo);
  expect(ejecutar).toHaveBeenCalledWith(
    'docker',
    argumentosDeDocker('todo el historial', RAIZ_DEL_REPOSITORIO),
  );
});
