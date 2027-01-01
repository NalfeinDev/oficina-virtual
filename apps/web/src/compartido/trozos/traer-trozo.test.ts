import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { servidorSimulado } from '../../pruebas/servidor-simulado';
import { traerTrozo } from './traer-trozo';

const EN_MARCHA = '/assets/index-a.js';
const NO_LLEGA = new TypeError('Failed to fetch dynamically imported module');

const recargar = vi.fn<() => void>();
const olvidar = vi.fn<() => void>();
const publicar = (programa: string) =>
  servidorSimulado.use(
    http.get('*/', () => HttpResponse.html(`<script type="module" src="${programa}"></script>`)),
  );
const importar = vi.fn<() => Promise<string>>();

async function sigueEsperando(promesa: Promise<unknown>): Promise<boolean> {
  const espera = new Promise((resolver) => setTimeout(resolver, 50, 'nada'));
  return (await Promise.race([promesa, espera])) === 'nada';
}

beforeEach(() => {
  recargar.mockClear();
  importar.mockReset().mockRejectedValue(NO_LLEGA);
  sessionStorage.clear();
  document.head.innerHTML = `<script type="module" src="${EN_MARCHA}"></script>`;
  vi.stubGlobal('location', { href: 'http://localhost/', reload: recargar });
});
afterEach(() => {
  vi.unstubAllGlobals();
  document.head.replaceChildren();
});

it('si llega a la primera, no mira nada más', async () => {
  importar.mockResolvedValue('la página');

  await expect(traerTrozo(importar, olvidar)).resolves.toBe('la página');
});

it.each([
  ['no hay red', () => HttpResponse.error()],
  ['el servidor no atiende', () => HttpResponse.text('', { status: 502 })],
])('si %s, es un fallo de conexión y no recarga', async (_caso, responder) => {
  servidorSimulado.use(http.get('*/', responder));

  await expect(traerTrozo(importar, olvidar)).rejects.toMatchObject({
    name: 'TrozoSinTraer',
    motivo: 'sinConexion',
  });
  expect(recargar).not.toHaveBeenCalled();
});

describe('con conexión y la misma versión', () => {
  beforeEach(() => publicar(EN_MARCHA));

  it('lo vuelve a pedir sin recargar', async () => {
    importar.mockRejectedValueOnce(NO_LLEGA).mockResolvedValue('la página');

    await expect(traerTrozo(importar, olvidar)).resolves.toBe('la página');
    expect(recargar).not.toHaveBeenCalled();
  });

  it('si ni así llega, recarga una sola vez, y después enseña el fallo de verdad', async () => {
    expect(await sigueEsperando(traerTrozo(importar, olvidar))).toBe(true);
    expect(recargar).toHaveBeenCalledOnce();

    await expect(traerTrozo(importar, olvidar)).rejects.toBe(NO_LLEGA);
    expect(recargar).toHaveBeenCalledOnce();
  });
});

describe('si se ha publicado otra versión', () => {
  beforeEach(() => publicar('/assets/index-b.js'));

  it('recarga una sola vez, y si sigue igual lo cuenta como versión nueva', async () => {
    expect(await sigueEsperando(traerTrozo(importar, olvidar))).toBe(true);
    expect(importar).toHaveBeenCalledOnce();

    await expect(traerTrozo(importar, olvidar)).rejects.toMatchObject({ motivo: 'versionNueva' });
    expect(recargar).toHaveBeenCalledOnce();
  });

  it('otra publicación posterior puede recargar otra vez', async () => {
    await sigueEsperando(traerTrozo(importar, olvidar));
    document.head.innerHTML = '<script type="module" src="/assets/index-c.js"></script>';
    await sigueEsperando(traerTrozo(importar, olvidar));

    expect(recargar).toHaveBeenCalledTimes(2);
  });
});
