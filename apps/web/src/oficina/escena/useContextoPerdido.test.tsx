import { type RootState, useThree } from '@react-three/fiber';
import { act, create } from '@react-three/test-renderer';
import { Component, type ReactNode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { VigilarContexto } from './VigilarContexto';

const alFallar = vi.fn<(evento: Event) => void>((evento) => evento.preventDefault());

class Limite extends Component<{ children: ReactNode }, { haFallado: boolean }> {
  override state = { haFallado: false };
  static getDerivedStateFromError() {
    return { haFallado: true };
  }
  override render() {
    return this.state.haFallado ? null : this.props.children;
  }
}

async function montar() {
  let estado: RootState | undefined;
  function Espia() {
    estado = useThree();
    return null;
  }
  const { unmount } = await create(
    <Limite>
      <Espia />
      <VigilarContexto />
    </Limite>,
  );
  if (!estado) throw new Error('La escena no se ha montado');
  const { gl } = estado;
  gl.shadowMap.needsUpdate = false;
  return {
    unmount,
    hayQueRecalcularSombras: () => gl.shadowMap.needsUpdate,
    avisar: (tipo: string) => gl.domElement.dispatchEvent(new Event(tipo)),
  };
}

const esperar = (ms: number) => act(async () => vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  window.addEventListener('error', alFallar);
});
afterEach(() => {
  vi.useRealTimers();
  window.removeEventListener('error', alFallar);
  alFallar.mockClear();
});

it('si el dibujo vuelve a tiempo, se repinta con sus sombras y no hay aviso', async () => {
  const { avisar, hayQueRecalcularSombras, unmount } = await montar();
  avisar('webglcontextlost');
  await esperar(2999);
  avisar('webglcontextrestored');
  expect(hayQueRecalcularSombras()).toBe(true);

  await esperar(10_000);
  expect(alFallar).not.toHaveBeenCalled();
  await unmount();
});

it('si no vuelve en tres segundos, falla para que salga el aviso', async () => {
  const { avisar } = await montar();
  avisar('webglcontextlost');
  await esperar(2999);
  expect(alFallar).not.toHaveBeenCalled();
  await esperar(1);

  expect(alFallar).toHaveBeenCalledOnce();
});

it('al cerrar la oficina se deja de esperar', async () => {
  const { avisar, unmount } = await montar();
  avisar('webglcontextlost');
  await unmount();
  await esperar(10_000);

  expect(alFallar).not.toHaveBeenCalled();
});
