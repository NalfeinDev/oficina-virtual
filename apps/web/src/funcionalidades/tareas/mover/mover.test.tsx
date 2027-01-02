import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { coger, llevarA, soltarEn } from '../../../pruebas/arrastrar';
import { ConConsultas } from '../../../pruebas/con-consultas';
import { simularPreferenciaDeMovimiento } from '../../../pruebas/movimiento-de-prueba';
import { crearTarea } from '../datos/cambios';
import { crearTareasInventadas } from '../datos/inventadas';
import { MS_EN_EL_BORDE } from '../mes/useBordesDelMes';
import { PaginaDelMes } from '../mes/PaginaDelMes';
import { PanelDeTareas } from '../PanelDeTareas';
import type { TareaNueva } from '../tarea';
import { MS_DEL_AVISO } from './AvisoDeMover';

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

function pintar(direccion: '/' | '/calendario', tareas: ReturnType<typeof crear>[]) {
  vi.mocked(crearTareasInventadas).mockReturnValue(tareas);
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <PanelDeTareas departamento="coordinacion" alApuntar={vi.fn<() => void>()} />,
      },
      { path: '/calendario', Component: PaginaDelMes },
    ],
    { initialEntries: [direccion] },
  );
  render(
    <ConConsultas>
      <RouterProvider router={router} />
    </ConConsultas>,
  );
  return userEvent.setup();
}

const buscarDia = (nombre: RegExp) => screen.getByRole('button', { name: nombre });
const buscarCasilla = (nombre: RegExp) => screen.getByRole('gridcell', { name: nombre });
const leerTitulo = () => screen.getByRole('heading', { level: 1 }).textContent;
const buscarAviso = () => screen.queryByText(/, al? /);

function buscarArrastrable(texto: string, donde: HTMLElement = document.body) {
  const cosa = within(donde).getByText(texto).closest<HTMLElement>('li, .sobre-color');
  if (!cosa) throw new Error(`«${texto}» no está`);
  return cosa;
}

async function abrir(usuaria: ReturnType<typeof pintar>, texto: string) {
  await usuaria.click(screen.getByRole('button', { name: `Cambiar día y hora: ${texto}` }));
  return within(screen.getByRole('dialog', { name: 'Cambiar día' }));
}

function adelantar(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe('arrastrar en la portada', () => {
  it.each([
    ['Lo siguiente', 'Regar'],
    ['Después', 'Barrer'],
  ])('desde «%s» a otro día de la semana, y se deshace', async (bloque, texto) => {
    const usuaria = pintar('/', [crear('Regar', { hora: '18:00' }), crear('Barrer')]);
    const tarea = buscarArrastrable(texto, screen.getByRole('region', { name: bloque }));
    await coger(tarea);
    expect(tarea).toHaveAttribute('data-cogida');

    await llevarA(buscarDia(/^Domingo 3/));
    expect(buscarDia(/^Domingo 3/)).toHaveAttribute('data-encima');
    await llevarA(buscarDia(/^Viernes 1/));
    expect(buscarDia(/^Domingo 3/)).not.toHaveAttribute('data-encima');
    expect(buscarDia(/^Viernes 1/)).not.toHaveAttribute('data-encima');

    await soltarEn(buscarDia(/^Domingo 3/));
    expect(buscarAviso()).toHaveTextContent(`${texto}, a mañana`);
    expect(buscarDia(/^Domingo 3/)).toHaveAccessibleName(/Agenda y hogar/);

    await usuaria.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(buscarAviso()).toBeNull();
    expect(buscarDia(/^Domingo 3/)).toHaveAccessibleName(/nada/);
  });
});

describe('arrastrar en el mes', () => {
  it('de una casilla a otra, conservando la hora', async () => {
    const usuaria = pintar('/calendario', [crear('Regar', { hora: '18:00' })]);
    await coger(buscarArrastrable('Regar', buscarCasilla(/^Sábado 2 de/)));
    await soltarEn(buscarCasilla(/^Jueves 7/));

    expect(buscarAviso()).toHaveTextContent('Regar, al jueves 7');
    await usuaria.click(buscarCasilla(/^Jueves 7/));
    expect(screen.getByRole('button', { name: 'Hecha: Regar, 18:00, con Vera' })).toBeVisible();
  });

  it.each([
    ['Solo esta', 5, 'Sábado 9 de enero: Regar'],
    ['Todas', 4, 'Sábado 9 de enero: nada'],
  ])('si se repite, pregunta: %s', async (respuesta, cuantas, elSabado) => {
    const usuaria = pintar('/calendario', [crear('Regar', { repeticion: 'semana' })]);
    await coger(buscarArrastrable('Regar', buscarCasilla(/^Sábado 2 de/)));
    await soltarEn(buscarCasilla(/^Lunes 4 de/));
    expect(screen.getByRole('dialog', { name: '¿Solo esta o todas?' })).toBeVisible();

    await usuaria.click(screen.getByRole('button', { name: respuesta }));

    expect(screen.getAllByRole('gridcell', { name: /Regar/ })).toHaveLength(cuantas);
    expect(buscarCasilla(/^Lunes 4 de/)).toHaveAccessibleName('Lunes 4 de enero: Regar');
    expect(buscarCasilla(/^Sábado 9/)).toHaveAccessibleName(elSabado);
  });

  it('se puede cancelar la pregunta', async () => {
    const usuaria = pintar('/calendario', [crear('Regar', { repeticion: 'semana' })]);
    await coger(buscarArrastrable('Regar', buscarCasilla(/^Sábado 2 de/)));
    await soltarEn(buscarCasilla(/^Lunes 4 de/));
    await usuaria.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(buscarAviso()).toBeNull();
    expect(buscarCasilla(/^Sábado 2 de/)).toHaveAccessibleName(/Regar/);
  });

  it.each([
    [800, 'Febrero de 2027'],
    [0, 'Diciembre de 2026'],
  ])('esperando en el borde (%i) se pasa de mes', async (clientX, titulo) => {
    pintar('/calendario', [crear('Regar')]);
    const mes = screen.getByRole('grid');
    vi.spyOn(mes, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 800, 600));
    await coger(buscarArrastrable('Regar', buscarCasilla(/^Sábado 2 de/)));
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });

    await llevarA(mes, { clientX, clientY: 300 });
    await llevarA(mes, { clientX: 400, clientY: 300 });
    adelantar(MS_EN_EL_BORDE);
    expect(leerTitulo()).toBe('Enero de 2027');

    await llevarA(mes, { clientX, clientY: 300 });
    adelantar(MS_EN_EL_BORDE);
    expect(leerTitulo()).toBe(titulo);

    await llevarA(mes, { clientX, clientY: 700 });
    adelantar(MS_EN_EL_BORDE);
    expect(leerTitulo()).toBe(titulo);
    await soltarEn(document.body);
  });
});

describe('cambiar día sin arrastrar', () => {
  it('hace lo mismo, con el mismo aviso, y el foco no se pierde', async () => {
    const usuaria = pintar('/', [crear('Regar'), crear('Barrer')]);
    const ventana = await abrir(usuaria, 'Barrer');
    await usuaria.click(ventana.getByRole('button', { name: 'Mañana' }));

    expect(buscarAviso()).toHaveTextContent('Barrer, a mañana');
    expect(screen.queryByRole('region', { name: 'Después' })).toBeNull();
    await waitFor(() => expect(document.body).not.toHaveFocus());
  });

  it('en el mes pequeño se ve lo que hay, y un día pasado no se puede elegir', async () => {
    const usuaria = pintar('/', [crear('Regar'), crear('Barrer', { dia: '2027-02-04' })]);
    const ventana = await abrir(usuaria, 'Regar');
    expect(ventana.getByRole('button', { name: 'Mes anterior' })).toBeDisabled();
    await usuaria.click(ventana.getByRole('gridcell', { name: /^Viernes 1 de enero/ }));
    expect(buscarAviso()).toBeNull();

    await usuaria.click(ventana.getByRole('button', { name: 'Mes siguiente' }));
    await usuaria.click(ventana.getByRole('gridcell', { name: 'Jueves 4 de febrero: Barrer' }));
    expect(buscarAviso()).toHaveTextContent('Regar, al jueves 4 de febrero');
  });

  it('con el teclado se recorre el mes, y solo Intro o espacio eligen', async () => {
    const usuaria = pintar('/', [crear('Regar')]);
    const ventana = await abrir(usuaria, 'Regar');
    act(() => ventana.getByRole('gridcell', { selected: true }).focus());
    await usuaria.keyboard('{ArrowUp}{ArrowDown}{ArrowRight}a');
    expect(ventana.getByRole('gridcell', { name: /^Domingo 10/ })).toHaveFocus();
    expect(buscarAviso()).toBeNull();

    await usuaria.keyboard('{Enter}');
    expect(buscarAviso()).toHaveTextContent('Regar, al domingo 10');
  });

  it('elegir el mismo día o cerrar con Esc no cambia nada, y el foco vuelve', async () => {
    const usuaria = pintar('/', [crear('Regar')]);
    await usuaria.click((await abrir(usuaria, 'Regar')).getByRole('button', { name: 'Hoy' }));
    expect(buscarAviso()).toBeNull();

    await abrir(usuaria, 'Regar');
    await usuaria.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Cambiar día y hora: Regar' })).toHaveFocus(),
    );
  });

  it('una que se repite también pregunta, y Esc lo deja como estaba', async () => {
    const usuaria = pintar('/', [crear('Regar', { repeticion: 'semana' })]);
    const ventana = await abrir(usuaria, 'Regar');
    await usuaria.click(ventana.getByRole('button', { name: 'Algún día' }));
    expect(screen.getByRole('dialog', { name: '¿Solo esta o todas?' })).toBeVisible();

    await usuaria.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(buscarAviso()).toBeNull();
  });
});

describe('la hora, en el mismo globo', () => {
  it.each([
    ['1 h', 'Regar, de 17:00 a 18:00', '17:00 a 18:00'],
    ['Sin hora', 'Regar, sin hora', 'Sin hora'],
  ])('%s se guarda sin cerrarlo, y se deshace', async (opcion, aviso, queda) => {
    const usuaria = pintar('/', [crear('Regar', { hora: '17:00' })]);
    const globo = await abrir(usuaria, 'Regar');
    await usuaria.click(globo.getByRole('button', { name: opcion }));
    expect(screen.getByText(aviso)).toBeVisible();
    expect(screen.getByRole('dialog', { name: 'Cambiar día' })).toBeVisible();
    expect(screen.getByText(queda, { selector: '[title]' })).toBeVisible();

    await usuaria.click(screen.getByRole('button', { name: 'Deshacer', hidden: true }));
    expect(screen.getByText('17:00', { selector: '[title]' })).toBeVisible();
  });

  it('si se repite, pregunta', async () => {
    const usuaria = pintar('/', [crear('Regar', { hora: '17:00', repeticion: 'semana' })]);
    await usuaria.click((await abrir(usuaria, 'Regar')).getByRole('button', { name: '1 h' }));
    await usuaria.click(screen.getByRole('button', { name: 'Todas' }));
    expect(screen.getByText('Regar, de 17:00 a 18:00')).toBeVisible();
    expect(screen.getByText(/Cada semana/)).toBeVisible();
  });

  it('el guion de una sin hora también lo abre', async () => {
    const usuaria = pintar('/', [crear('Regar', { hora: '17:00' }), crear('Barrer')]);
    const globo = await abrir(usuaria, 'Barrer');
    await usuaria.type(globo.getByRole('combobox', { name: 'Inicio' }), '18{Enter}');
    expect(screen.getByText('Barrer, a las 18:00')).toBeVisible();
  });
});

it('el aviso se va solo, pero espera mientras se mira', async () => {
  const usuaria = pintar('/', [crear('Regar'), crear('Barrer')]);
  await usuaria.click(screen.getByRole('button', { name: 'Cambiar día y hora: Barrer' }));
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  fireEvent.click(screen.getByRole('button', { name: 'Algún día', hidden: false }));
  const deshacer = screen.getByRole('button', { name: 'Deshacer', hidden: true });

  fireEvent.pointerEnter(deshacer);
  fireEvent.focus(deshacer);
  adelantar(MS_DEL_AVISO);
  expect(buscarAviso()).toHaveTextContent('Barrer, a algún día');

  fireEvent.blur(deshacer);
  fireEvent.pointerEnter(deshacer);
  fireEvent.pointerLeave(deshacer);
  adelantar(MS_DEL_AVISO);
  expect(buscarAviso()).toBeNull();
});
