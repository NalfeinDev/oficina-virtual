import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { coger, llevarA, soltarEn } from '../../../pruebas/arrastrar';
import { ConConsultas } from '../../../pruebas/con-consultas';
import { ObservadorQuieto } from '../../../pruebas/observador-quieto';
import { crearTarea } from '../datos/cambios';
import { crearTareasInventadas } from '../datos/inventadas';
import { MS_ENTRE_PASOS } from '../lista/useBajarAlArrastrar';
import { PaginaDelMes } from '../mes/PaginaDelMes';
import { contarLineas } from '../mes/useLineasPorCasilla';

vi.mock(import('../datos/inventadas'));

const HOY = '2027-01-02';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${HOY}T11:00:00Z`) });
});
afterEach(() => {
  vi.useRealTimers();
});

const crear = (texto: string, dia = HOY) =>
  crearTarea({
    texto,
    departamento: 'hogar',
    dia,
    hora: undefined,
    duracion: undefined,
    repeticion: undefined,
  });

function pintar({ esBaja }: { esBaja: boolean }) {
  vi.stubGlobal('matchMedia', (consulta: string) =>
    Object.assign(new EventTarget(), {
      matches: consulta.includes('min-width') || (esBaja && consulta.includes('max-height')),
    }),
  );
  vi.mocked(crearTareasInventadas).mockReturnValue([
    crear('Regar'),
    crear('Barrer'),
    { ...crear('Fregar'), hechaEl: HOY },
    crear('Caldera', '2026-12-31'),
    crear('Carta', '2027-01-01'),
  ]);
  render(
    <ConConsultas>
      <MemoryRouter>
        <PaginaDelMes />
      </MemoryRouter>
    </ConConsultas>,
  );
  return userEvent.setup();
}

const buscarBloque = (name: string) => within(screen.getByRole('region', { name }));
const buscarLaLista = () => {
  const lista = screen
    .getByRole('region', { name: 'Después' })
    .querySelector<HTMLElement>('.overflow-y-auto');
  if (!lista) throw new Error('No hay lista');
  return lista;
};

it('lo hecho y lo de otros días se ven en el sitio de la lista, no debajo', async () => {
  const usuaria = pintar({ esBaja: false });
  await usuaria.click(screen.getByRole('button', { name: /^Llevas 1 de 3/ }));
  expect(buscarBloque('Lo hecho').getByRole('checkbox')).toBeChecked();
  expect(screen.queryByRole('region', { name: 'Después' })).toBeNull();

  await usuaria.click(screen.getByRole('button', { name: /^Tienes 2 cosas/ }));
  expect(buscarBloque('De otros días').getByRole('button', { name: 'Caldera' })).toBeVisible();

  await usuaria.click(screen.getByRole('button', { name: /^Tienes 2 cosas/ }));
  expect(buscarBloque('Después').getByRole('button', { name: 'Barrer' })).toBeVisible();
});

it('con poca altura, lo pendiente va en una línea', () => {
  pintar({ esBaja: true });
  const tarjeta = buscarBloque('Pendiente de otros días');
  expect(tarjeta.getByRole('button', { name: 'Pasar a hoy' })).toBeVisible();
  expect(tarjeta.getByText('+1')).toBeVisible();
  expect(tarjeta.queryByRole('button', { name: 'Otro día' })).toBeNull();
});

it('el fundido dice si queda algo por ver arriba o abajo', () => {
  pintar({ esBaja: false });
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
  pintar({ esBaja: false });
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
  pintar({ esBaja: false });
  const medida = {
    target: document.body,
    contentRect: new DOMRect(0, 0, 700, 300),
    borderBoxSize: [],
    contentBoxSize: [],
    devicePixelContentBoxSize: [],
  };
  act(() => {
    for (const avisar of observadores) avisar([medida], new ObservadorQuieto());
  });
  expect(
    within(screen.getByRole('gridcell', { name: /^Sábado 2 de/ })).getByText('3 más'),
  ).toBeInTheDocument();
});
