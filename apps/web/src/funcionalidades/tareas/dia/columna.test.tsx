import { act, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { coger, llevarA, soltarEn } from '../../../pruebas/arrastrar';
import { ObservadorQuieto } from '../../../pruebas/observador-quieto';
import { crear, HOY, MEDIODIA, pintarTareas } from '../../../pruebas/tareas-de-prueba';
import { MS_ENTRE_PASOS } from '../lista/useBajarAlArrastrar';
import { contarLineas } from '../mes/useLineasPorCasilla';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: MEDIODIA });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function pintar() {
  vi.stubGlobal('matchMedia', (consulta: string) =>
    Object.assign(new EventTarget(), { matches: consulta.includes('min-width') }),
  );
  return pintarTareas(
    [
      crear('Regar'),
      crear('Barrer'),
      crear('Fregar', { hechaEl: HOY }),
      crear('Caldera', { dia: '2026-12-31' }),
      crear('Carta', { dia: '2027-01-01' }),
    ],
    { direccion: '/calendario' },
  ).usuaria;
}

const buscarBloque = (name: string) => within(screen.getByRole('region', { name }));
const buscarLaLista = () => {
  const lista = screen
    .getByRole('region', { name: 'Las tareas del día' })
    .querySelector<HTMLElement>('.se-desvanece');
  if (!lista) throw new Error('No hay lista');
  return lista;
};

it('lo de otros días se ve en el sitio de la lista, no debajo', async () => {
  const usuaria = pintar();
  await usuaria.click(screen.getByRole('button', { name: /^Tienes 2 cosas/ }));
  expect(buscarBloque('De otros días').getByRole('button', { name: 'Caldera' })).toBeVisible();
  expect(screen.queryByRole('region', { name: 'Las tareas del día' })).toBeNull();

  await usuaria.click(screen.getByRole('button', { name: /^Tienes 2 cosas/ }));
  expect(buscarBloque('Las tareas del día').getByRole('button', { name: 'Barrer' })).toBeVisible();
});

it('el fundido dice si queda algo por ver arriba o abajo', () => {
  pintar();
  const lista = buscarLaLista();
  Object.defineProperties(lista, {
    scrollHeight: { value: 400 },
    clientHeight: { value: 200 },
  });
  fireEvent.scroll(lista);
  expect(lista).toHaveAttribute('data-abajo');
  expect(lista).not.toHaveAttribute('data-arriba');

  lista.scrollTop = 200;
  fireEvent.scroll(lista);
  expect(lista).not.toHaveAttribute('data-abajo');
  expect(lista).toHaveAttribute('data-arriba');
});

it('al arrastrar cerca del borde, la lista se mueve sola', async () => {
  pintar();
  const lista = buscarLaLista();
  const mover = vi.fn<(destino: ScrollToOptions) => void>();
  Object.assign(lista, { scrollBy: mover });
  vi.spyOn(lista, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 300, 200));
  const fila = screen.getByRole('checkbox', { name: /^Barrer/ }).closest('li');
  await coger(fila ?? document.body);
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });

  for (const [clientX, clientY, pasos] of [
    [100, 190, [6]],
    [100, 10, [-6]],
    [100, 100, []],
    [400, 190, []],
  ] as const) {
    mover.mockClear();
    await llevarA(lista, { clientX, clientY });
    act(() => {
      vi.advanceTimersByTime(MS_ENTRE_PASOS);
    });
    expect(mover.mock.calls.map(([destino]) => destino.top)).toEqual(pasos);
  }
  await soltarEn(document.body);
});

it.each([
  [0, 4],
  [60, 1],
  [88, 2],
  [160, 5],
])('en una casilla de %i de alto caben %i líneas', (alto, lineas) => {
  expect(contarLineas(alto)).toBe(lineas);
});

it('la casilla enseña las que caben según lo que mida el mes', () => {
  const observadores: ResizeObserverCallback[] = [];
  vi.stubGlobal(
    'ResizeObserver',
    class extends ObservadorQuieto {
      constructor(alMedir: ResizeObserverCallback) {
        super();
        observadores.push(alMedir);
      }
    },
  );
  pintar();
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(300);
  act(() => {
    for (const avisar of observadores) avisar([], new ObservadorQuieto());
  });
  expect(
    within(screen.getByRole('gridcell', { name: /^Sábado 2 de/ })).getByText('3 más'),
  ).toBeInTheDocument();
});
