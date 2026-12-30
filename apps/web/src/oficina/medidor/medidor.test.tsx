import { flushGlobalEffects } from '@react-three/fiber';
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { MedidorOpcional } from './MedidorOpcional';
import { escribirResumen, resumirFotogramas } from './resumen';

afterEach(() => {
  history.replaceState(null, '', '/');
  vi.unstubAllEnvs();
});

function pintarFotograma(instante: number) {
  flushGlobalEffects('before', instante);
  flushGlobalEffects('after', instante);
}

describe('resumen', () => {
  it('calcula los fps, la media, la peor espera y el tiempo de código', () => {
    const resumen = resumirFotogramas([10, 10, 40], [1, 2, 3]);

    expect(resumen).toEqual({ fps: 50, entreFotogramas: 20, peorEspera: 40, trabajo: 2 });
    expect(escribirResumen(resumen, false)).toBe(
      '50 fps · 20,0 ms por fotograma · peor 40,0 ms · código 2,0 ms · en marcha',
    );
  });

  it('sin fotogramas no inventa nada', () => {
    expect(resumirFotogramas([], []).fps).toBe(0);
  });
});

describe('medidor', () => {
  it('no sale si no se pide', () => {
    const { container } = render(<MedidorOpcional />);

    expect(container).toBeEmptyDOMElement();
  });

  it('con ?fps mide mientras se mueve y no cuenta las pausas', async () => {
    history.replaceState(null, '', '/?fps');
    render(<MedidorOpcional />);
    const medidor = await screen.findByLabelText('Rendimiento');

    for (const instante of [1000, 1020, 1040]) pintarFotograma(instante);
    flushGlobalEffects('tail', 1040);
    expect(medidor).toHaveTextContent('50 fps');
    expect(medidor).toHaveTextContent('quieta');

    for (const instante of [9000, 9010, 9020, 9300]) pintarFotograma(instante);
    expect(medidor).toHaveTextContent('peor 280,0 ms');
    expect(medidor).toHaveTextContent('en marcha');
  });

  it('si se para antes de medir nada, sigue pidiendo que se mueva la cámara', async () => {
    history.replaceState(null, '', '/?fps');
    render(<MedidorOpcional />);
    const medidor = await screen.findByLabelText('Rendimiento');
    flushGlobalEffects('tail', 1000);

    expect(medidor).toHaveTextContent('Mueve la cámara para medir');
  });

  it('en la web publicada no existe, aunque se pida', async () => {
    history.replaceState(null, '', '/?fps');
    vi.stubEnv('MODE', 'production');
    vi.resetModules();
    const publicado = await import('./MedidorOpcional');
    const { container } = render(<publicado.MedidorOpcional />);

    expect(container).toBeEmptyDOMElement();
  });
});
