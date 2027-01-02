import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ConConsultas } from '../../../pruebas/con-consultas';
import { simularPreferenciaDeMovimiento } from '../../../pruebas/movimiento-de-prueba';
import { crearTarea } from '../datos/cambios';
import { crearTareasInventadas } from '../datos/inventadas';
import type { TareaNueva } from '../tarea';
import { PaginaDelMes } from './PaginaDelMes';

vi.mock(import('../datos/inventadas'));

const HOY = '2027-01-02';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${HOY}T11:00:00Z`) });
  simularPreferenciaDeMovimiento(true);
});
afterEach(() => {
  vi.useRealTimers();
});

const crear = (texto: string, datos: Partial<TareaNueva> = {}) =>
  crearTarea({
    texto,
    departamento: 'hogar',
    dia: HOY,
    hora: undefined,
    duracion: undefined,
    repeticion: undefined,
    ...datos,
  });

function pintar(tareas = [crear('Regar')], direccion = '/calendario') {
  vi.mocked(crearTareasInventadas).mockReturnValue(tareas);
  const router = createMemoryRouter([{ path: '/calendario', Component: PaginaDelMes }], {
    initialEntries: [direccion],
  });
  render(
    <ConConsultas>
      <RouterProvider router={router} />
    </ConConsultas>,
  );
  return { usuaria: userEvent.setup(), router };
}

const buscarElegido = () => screen.getByRole('gridcell', { selected: true });
const buscarCasilla = (nombre: RegExp) => screen.getByRole('gridcell', { name: nombre });
const leerNombres = () => buscarElegido().getAttribute('aria-label')?.split(': ')[1];
const leerTitulo = () => screen.getByRole('heading', { level: 1 }).textContent;

describe('el mes', () => {
  it('empieza en lunes, con hoy elegido y sus tareas al lado', () => {
    pintar();
    const [primera] = screen.getAllByRole('gridcell');

    expect(leerTitulo()).toBe('Enero de 2027');
    expect(primera).toHaveAccessibleName('Lunes 28 de diciembre: nada');
    expect(screen.getAllByRole('gridcell')).toHaveLength(35);
    expect(buscarElegido()).toHaveAttribute('aria-current', 'date');
    expect(screen.getByRole('region', { name: 'Hoy' })).toHaveTextContent('Regar');
  });

  it('cada casilla enseña tres y cuenta las demás', () => {
    pintar(['Una', 'Dos', 'Tres', 'Cuatro', 'Cinco'].map((texto) => crear(texto)));

    expect(
      within(buscarElegido())
        .getAllByRole('listitem')
        .map((una) => una.textContent),
    ).toEqual(['Una', 'Dos', 'Tres', '2 más']);
  });

  it('Salud y Gastos van en discreto, y lo que se repite sale en todos sus días', () => {
    pintar([
      crear('Dentista', {
        departamento: 'salud',
        hora: '17:00',
        duracion: undefined,
        repeticion: 'semana',
      }),
      crear('Recibo del agua', { departamento: 'gastos' }),
    ]);

    expect(screen.queryByText(/Dentista|Recibo/)).toBeNull();
    expect(buscarElegido()).toHaveAccessibleName('Sábado 2 de enero: Cita, Algo con Leo');
    expect(screen.getAllByRole('gridcell', { name: /Cita/ })).toHaveLength(5);
  });

  it('al tocar un día cambia el de al lado, y ahí se apunta y se marca', async () => {
    const { usuaria } = pintar();
    await usuaria.click(buscarCasilla(/^Martes 5/));
    await usuaria.type(
      screen.getByRole('textbox', { name: 'Apunta algo para el martes' }),
      'barrer{Enter}',
    );
    expect(buscarElegido()).toHaveAccessibleName('Martes 5 de enero: Barrer');

    await usuaria.click(screen.getByRole('button', { name: /^Hecha: Barrer/ }));
    expect(buscarElegido()).toHaveAccessibleName('Martes 5 de enero: nada');
    expect(
      within(buscarCasilla(/^Sábado 2 de/))
        .getByText('Barrer')
        .closest('li'),
    ).toHaveClass('line-through');
  });
});

describe('moverse', () => {
  it('con los botones, sin llenar el historial', async () => {
    const { usuaria, router } = pintar([], '/calendario?desde=hogar&dia=2027-01-31');
    await usuaria.click(screen.getByRole('button', { name: 'Mes siguiente' }));
    expect(buscarElegido()).toHaveAccessibleName(/^Domingo 28 de febrero/);

    await usuaria.click(screen.getByRole('button', { name: 'Mes anterior' }));
    expect(leerTitulo()).toBe('Enero de 2027');
    await usuaria.click(screen.getByRole('button', { name: 'Hoy' }));
    expect(buscarElegido()).toHaveAccessibleName(/^Sábado 2 de enero/);
    expect(router.state.location.search).toBe(`?desde=hogar&dia=${HOY}`);
    expect(router.state.historyAction).toBe('REPLACE');
  });

  it.each([
    ['ArrowLeft', /^Lunes 4 de enero/],
    ['ArrowRight', /^Miércoles 6 de enero/],
    ['ArrowUp', /^Martes 29 de diciembre/],
    ['ArrowDown', /^Martes 12 de enero/],
    ['Home', /^Lunes 4 de enero/],
    ['End', /^Domingo 10 de enero/],
    ['PageUp', /^Sábado 5 de diciembre/],
    ['PageDown', /^Viernes 5 de febrero/],
  ])('con la tecla %s, y el foco va con ella', async (tecla, destino) => {
    const { usuaria } = pintar([], '/calendario?dia=2027-01-05');
    buscarElegido().focus();
    await usuaria.keyboard(`{${tecla}}`);

    expect(buscarElegido()).toHaveAccessibleName(destino);
    expect(buscarElegido()).toHaveFocus();
  });

  it('otra tecla, o Inicio en lunes, no mueven nada', async () => {
    const { usuaria } = pintar([], '/calendario?dia=2027-01-04');
    buscarElegido().focus();
    await usuaria.keyboard('x{Home}');

    expect(buscarElegido()).toHaveAccessibleName(/^Lunes 4 de enero/);
  });

  it.each([
    ['a la izquierda', [200, 10], [100, 20], 'Febrero de 2027'],
    ['a la derecha', [100, 10], [200, 20], 'Diciembre de 2026'],
    ['poco', [100, 10], [120, 10], 'Enero de 2027'],
    ['hacia abajo', [100, 10], [160, 200], 'Enero de 2027'],
  ] as const)('deslizando %s', (_, [x, y], [finX, finY], titulo) => {
    pintar([]);
    const mes = screen.getByRole('grid');
    fireEvent.touchStart(mes, { touches: [{ clientX: x, clientY: y }] });
    fireEvent.touchEnd(mes, { changedTouches: [{ clientX: finX, clientY: finY }] });

    expect(leerTitulo()).toBe(titulo);
  });

  it('con dos dedos no desliza', () => {
    pintar([]);
    const mes = screen.getByRole('grid');
    const dedo = { clientX: 200, clientY: 0 };
    fireEvent.touchStart(mes, { touches: [dedo, dedo] });
    fireEvent.touchEnd(mes, { changedTouches: [{ clientX: 0, clientY: 0 }] });

    expect(leerTitulo()).toBe('Enero de 2027');
  });
});

describe('la dirección', () => {
  it.each([
    ['?desde=hogar&dia=2027-03-08', '/hogar', /^Lunes 8 de marzo/],
    ['', '/coordinacion', /^Sábado 2 de enero/],
    ['?desde=otro&dia=2027-02-30', '/coordinacion', /^Sábado 2 de enero/],
  ])('%s dice adónde se vuelve y qué día se ve', (busqueda, vuelta, elegido) => {
    pintar([], `/calendario${busqueda}`);

    expect(screen.getByRole('link', { name: 'Volver a la oficina' })).toHaveAttribute(
      'href',
      vuelta,
    );
    expect(buscarElegido()).toHaveAccessibleName(elegido);
  });
});

it('las caras dejan ver solo lo de uno o varios', async () => {
  const { usuaria } = pintar([
    crear('Regar'),
    crear('Repasar', { departamento: 'estudios' }),
    crear('Paseo', { departamento: 'mascota' }),
  ]);
  const caras = within(screen.getByRole('group', { name: 'Ver solo lo de' }));
  await usuaria.click(caras.getByRole('button', { name: 'Ada' }));
  expect(leerNombres()).toBe('Repasar');
  await usuaria.click(caras.getByRole('button', { name: 'Vera' }));
  expect(leerNombres()).toBe('Regar, Repasar');
  await usuaria.click(caras.getByRole('button', { name: 'Ada', pressed: true }));
  expect(leerNombres()).toBe('Regar');
  await usuaria.click(caras.getByRole('button', { name: 'Ver todo' }));
  expect(leerNombres()).toBe('Regar, Repasar, Paseo');
});
