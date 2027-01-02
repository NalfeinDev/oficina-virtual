import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { coger, llevarA, soltarEn } from '../../../pruebas/arrastrar';
import { simularPreferenciaDeMovimiento } from '../../../pruebas/movimiento-de-prueba';
import {
  buscarCajita,
  crear,
  enLaCajita,
  MEDIODIA,
  pintarTareas,
} from '../../../pruebas/tareas-de-prueba';
import { MS_EN_EL_BORDE } from '../mes/useBordesDelMes';
import type { Tarea } from '../tarea';
import { MS_DE_LA_CAJITA } from './Cajita';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: MEDIODIA });
  simularPreferenciaDeMovimiento(true);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const pintar = (direccion: '/' | '/calendario', tareas: Tarea[]) =>
  pintarTareas(tareas, { direccion }).usuaria;

const buscarDia = (nombre: RegExp) => screen.getByRole('button', { name: nombre });
const buscarCasilla = (nombre: RegExp) => screen.getByRole('gridcell', { name: nombre });
const leerTitulo = () => screen.getByRole('heading', { level: 1 }).textContent;

function buscarArrastrable(texto: string, donde: HTMLElement = document.body) {
  const cosa = within(donde).getByText(texto).closest<HTMLElement>('li, .sobre-color');
  if (!cosa) throw new Error(`«${texto}» no está`);
  return cosa;
}

async function abrir(usuaria: ReturnType<typeof pintar>, texto: string) {
  await usuaria.click(screen.getByRole('button', { name: `Cambiar día y hora: ${texto}` }));
  return within(screen.getByRole('dialog', { name: 'Cambiar día u hora' }));
}

function adelantar(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe('arrastrar en la portada', () => {
  it.each([
    ['Lo siguiente', 'Regar'],
    ['Las tareas del día', 'Barrer'],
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
    expect(buscarCajita()).toHaveTextContent(`${texto}, a mañana`);
    expect(buscarDia(/^Domingo 3/)).toHaveAccessibleName(/Agenda y hogar/);

    await usuaria.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(buscarCajita()).toBeNull();
    expect(buscarDia(/^Domingo 3/)).toHaveAccessibleName(/nada/);
  });
});

describe('arrastrar en el mes', () => {
  it('de una casilla a otra, conservando la hora', async () => {
    const usuaria = pintar('/calendario', [crear('Regar', { hora: '18:00' })]);
    await coger(buscarArrastrable('Regar', buscarCasilla(/^Sábado 2 de/)));
    await soltarEn(buscarCasilla(/^Jueves 7/));

    expect(buscarCajita()).toHaveTextContent('Regar, al jueves 7');
    await usuaria.click(buscarCasilla(/^Jueves 7/));
    expect(screen.getByRole('button', { name: 'Hecha: Regar, 18:00, con Vera' })).toBeVisible();
  });

  it('si se repite, mueve solo esa, y desde la cajita se pasan todas', async () => {
    const usuaria = pintar('/calendario', [crear('Regar', { repeticion: 'semana' })]);
    await coger(buscarArrastrable('Regar', buscarCasilla(/^Sábado 2 de/)));
    await soltarEn(buscarCasilla(/^Lunes 4 de/));
    expect(screen.getAllByRole('gridcell', { name: /Regar/ })).toHaveLength(5);
    expect(buscarCasilla(/^Sábado 9/)).toHaveAccessibleName('Sábado 9 de enero: Regar');
    expect(enLaCajita().getByText('Se repite cada sábado')).toBeVisible();

    await usuaria.click(screen.getByRole('button', { name: 'Pasar todas al lunes' }));
    expect(enLaCajita().getByText('Ahora, cada lunes')).toBeVisible();
    expect(buscarCasilla(/^Lunes 4 de/)).toHaveAccessibleName('Lunes 4 de enero: Regar');
    expect(buscarCasilla(/^Sábado 9/)).toHaveAccessibleName('Sábado 9 de enero: nada');

    await usuaria.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(buscarCasilla(/^Sábado 2 de/)).toHaveAccessibleName(/Regar/);
    expect(buscarCasilla(/^Sábado 9/)).toHaveAccessibleName(/Regar/);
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

it('una de las que no caben se arrastra desde su globo, que se aparta', async () => {
  const usuaria = pintar(
    '/calendario',
    ['Una', 'Dos', 'Tres', 'Cuatro', 'Cinco'].map((texto) => crear(texto)),
  );
  await usuaria.click(within(buscarCasilla(/^Sábado 2 de/)).getByRole('button', { name: '2 más' }));
  await coger(buscarArrastrable('Cinco', screen.getByRole('dialog')));
  await soltarEn(buscarCasilla(/^Jueves 7/));
  expect(buscarCasilla(/^Jueves 7/)).toHaveAccessibleName('Jueves 7 de enero: Cinco');
  expect(screen.queryByText('Sábado 2 de enero', { selector: 'h2' })).toBeNull();
});

it('al cogerla con el dedo, el móvil vibra un poco', async () => {
  const vibrar = vi.fn<(ms: number) => boolean>();
  vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { vibrate: vibrar }));
  pintar('/', [crear('Regar')]);
  await coger(buscarArrastrable('Regar'));
  expect(vibrar).toHaveBeenCalledOnce();
  await soltarEn(document.body);
});

describe('cambiar día sin arrastrar', () => {
  it('hace lo mismo, con el mismo aviso, y el foco no se pierde', async () => {
    const usuaria = pintar('/', [crear('Regar'), crear('Barrer')]);
    const ventana = await abrir(usuaria, 'Barrer');
    await usuaria.click(ventana.getByRole('button', { name: 'Mañana' }));

    expect(buscarCajita()).toHaveTextContent('Barrer, a mañana');
    expect(screen.queryByRole('checkbox', { name: /^Barrer/ })).toBeNull();
    await waitFor(() => expect(document.body).not.toHaveFocus());
  });

  it('en el mes pequeño se ve lo que hay, y un día pasado no se puede elegir', async () => {
    const usuaria = pintar('/', [crear('Regar'), crear('Barrer', { dia: '2027-02-04' })]);
    const ventana = await abrir(usuaria, 'Regar');
    expect(ventana.getByRole('button', { name: 'Mes anterior' })).toBeDisabled();
    await usuaria.click(ventana.getByRole('gridcell', { name: /^Viernes 1 de enero/ }));
    expect(buscarCajita()).toBeNull();

    await usuaria.click(ventana.getByRole('button', { name: 'Mes siguiente' }));
    await usuaria.click(ventana.getByRole('gridcell', { name: 'Jueves 4 de febrero: Barrer' }));
    expect(buscarCajita()).toHaveTextContent('Regar, al jueves 4 de febrero');
  });

  it('si cae en el mismo día de la semana, no hay nada que pasar a las demás', async () => {
    const usuaria = pintar('/', [crear('Regar', { repeticion: 'semana' })]);
    const ventana = await abrir(usuaria, 'Regar');
    act(() => ventana.getByRole('gridcell', { name: /^Viernes 1 de enero/ }).focus());
    await usuaria.keyboard('{Enter}');
    expect(buscarCajita()).toBeNull();
    await usuaria.click(ventana.getByRole('gridcell', { name: /^Sábado 16/ }));
    expect(enLaCajita().getByText('Se repite cada sábado')).toBeVisible();
    expect(screen.queryByRole('button', { name: /^Pasar todas/ })).toBeNull();
  });

  it('con el teclado se recorre el mes, y solo Intro o espacio eligen', async () => {
    const usuaria = pintar('/', [crear('Regar')]);
    const ventana = await abrir(usuaria, 'Regar');
    act(() => ventana.getByRole('gridcell', { selected: true }).focus());
    await usuaria.keyboard('{ArrowUp}{ArrowDown}{ArrowRight}a');
    expect(ventana.getByRole('gridcell', { name: /^Domingo 10/ })).toHaveFocus();
    expect(buscarCajita()).toBeNull();

    await usuaria.keyboard('{Enter}');
    expect(buscarCajita()).toHaveTextContent('Regar, al domingo 10');
  });

  it('elegir el mismo día o cerrar con Esc no cambia nada, y el foco vuelve', async () => {
    const usuaria = pintar('/', [crear('Regar')]);
    await usuaria.click((await abrir(usuaria, 'Regar')).getByRole('button', { name: 'Hoy' }));
    expect(buscarCajita()).toBeNull();

    await abrir(usuaria, 'Regar');
    await usuaria.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Cambiar día y hora: Regar' })).toHaveFocus(),
    );
  });

  it('una que se repite, a algún día: solo esa, o todas', async () => {
    const usuaria = pintar('/', [crear('Regar', { repeticion: 'semana' })]);
    const ventana = await abrir(usuaria, 'Regar');
    await usuaria.click(ventana.getByRole('button', { name: 'Algún día' }));
    expect(buscarCajita()).toHaveTextContent('Regar, a algún día');

    await usuaria.click(screen.getByRole('button', { name: 'Pasar todas a algún día' }));
    expect(enLaCajita().getByText('Todas, a algún día')).toBeVisible();
  });
});

async function abrirLaHora(usuaria: ReturnType<typeof pintar>, texto: string) {
  const globo = await abrir(usuaria, texto);
  await usuaria.click(globo.getByRole('button', { name: 'Hora' }));
  return globo;
}

describe('la hora, en el mismo globo', () => {
  it('cuánto dura se guarda sin cerrarlo; quitarla lo cierra, y se deshace', async () => {
    const usuaria = pintar('/', [crear('Regar', { hora: '17:00' })]);
    const globo = await abrirLaHora(usuaria, 'Regar');
    await usuaria.click(globo.getByRole('button', { name: '1 h' }));
    expect(globo.getByRole('button', { name: 'Fin: 18:00' })).toBeVisible();

    await usuaria.click(globo.getByRole('button', { name: 'Quitar la hora' }));
    expect(enLaCajita().getByText('Regar, sin hora')).toBeVisible();
    await usuaria.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(screen.getByText('17:00 a 18:00')).toBeVisible();
  });

  it('si se repite, cambia solo esa, y desde la cajita, todas', async () => {
    const usuaria = pintar('/', [crear('Regar', { hora: '17:00', repeticion: 'semana' })]);
    const globo = await abrirLaHora(usuaria, 'Regar');
    await usuaria.click(globo.getByRole('button', { name: 'Quitar la hora' }));
    await usuaria.click(screen.getByRole('button', { name: 'Cambiar todas' }));
    expect(enLaCajita().getByText('Cambiadas todas')).toBeVisible();
    expect(screen.getByText(/Cada semana/)).toBeVisible();
  });

  it('si se pone después de moverla, pasarlas todas lleva también la hora', async () => {
    const usuaria = pintar('/', [crear('Regar', { repeticion: 'semana' })]);
    await usuaria.click((await abrir(usuaria, 'Regar')).getByRole('button', { name: 'Mañana' }));
    await usuaria.click(enLaCajita().getByRole('button', { name: 'Añadir hora' }));
    await usuaria.click(enLaCajita().getByRole('button', { name: 'Otra' }));
    await usuaria.type(enLaCajita().getByRole('combobox'), '{Escape}{Escape}');
    await usuaria.click(enLaCajita().getByRole('button', { name: '12:00' }));
    await usuaria.click(screen.getByRole('button', { name: 'Pasar todas al domingo' }));
    await usuaria.click(buscarDia(/^Domingo 3/));
    expect(screen.getByRole('button', { name: /^Hecha: Regar, 12:00/ })).toBeVisible();
  });

  it('a una sin hora se le pone una de las habituales', async () => {
    const usuaria = pintar('/', [crear('Regar', { hora: '17:00' }), crear('Barrer')]);
    const globo = await abrirLaHora(usuaria, 'Barrer');
    await usuaria.click(globo.getByRole('button', { name: '20:00' }));
    expect(enLaCajita().getByText('Barrer, a las 20:00')).toBeVisible();
  });

  it('al soltarla en otro día, ofrece ponerle hora ahí mismo', async () => {
    const usuaria = pintar('/', [crear('Regar')]);
    await coger(buscarArrastrable('Regar'));
    await soltarEn(buscarDia(/^Domingo 3/));
    await usuaria.click(enLaCajita().getByRole('button', { name: 'Añadir hora' }));
    await usuaria.click(enLaCajita().getByRole('button', { name: '09:00' }));
    expect(enLaCajita().getByText('Regar, a mañana, a las 09:00')).toBeVisible();
  });
});

it('soltarla en un día que ya pasó no la mueve, y lo dice', async () => {
  pintar('/', [crear('Regar')]);
  await coger(buscarArrastrable('Regar'));
  await soltarEn(buscarDia(/^Viernes 1/));
  expect(enLaCajita().getByText('Ese día ya pasó')).toBeVisible();
  expect(buscarDia(/^Viernes 1/)).toHaveAccessibleName(/nada/);
});

it('la cajita se va sola, pero espera mientras se mira, y con Esc se quita', async () => {
  const usuaria = pintar('/', [crear('Regar'), crear('Barrer')]);
  await usuaria.click(screen.getByRole('button', { name: 'Cambiar día y hora: Barrer' }));
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  fireEvent.click(screen.getByRole('button', { name: 'Algún día' }));
  const deshacer = enLaCajita().getByRole('button', { name: 'Deshacer' });

  fireEvent.pointerEnter(deshacer, { pointerType: 'mouse' });
  adelantar(MS_DE_LA_CAJITA);
  expect(buscarCajita()).toHaveTextContent('Barrer, a algún día');

  fireEvent.pointerLeave(deshacer, { pointerType: 'mouse' });
  adelantar(MS_DE_LA_CAJITA);
  expect(buscarCajita()).toBeNull();
});

it('Esc quita la cajita', async () => {
  const usuaria = pintar('/', [crear('Regar')]);
  await usuaria.click((await abrir(usuaria, 'Regar')).getByRole('button', { name: 'Mañana' }));
  expect(buscarCajita()).not.toBeNull();
  await usuaria.keyboard('{Escape}');
  expect(buscarCajita()).toBeNull();
});
