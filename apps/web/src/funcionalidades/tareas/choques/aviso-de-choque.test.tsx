import { render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { simularPreferenciaDeMovimiento } from '../../../pruebas/movimiento-de-prueba';
import {
  buscarCajita,
  crear as crearSinHora,
  enLaCajita,
  HOY,
  MEDIODIA,
  pintarTareas,
} from '../../../pruebas/tareas-de-prueba';
import type { Tarea } from '../tarea';
import { AvisoDeChoque } from './AvisoDeChoque';

const MANANA = '2027-01-03';
const FRASE = 'A las 17:00 tienes una cita. ¿Mejor a las 18:00?';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: MEDIODIA });
  simularPreferenciaDeMovimiento(false);
});
afterEach(() => {
  vi.useRealTimers();
});

const crear = (texto: string, datos: Partial<Tarea> = {}) =>
  crearSinHora(texto, { hora: '17:00', duracion: 60, ...datos });
const CITA = crear('Dentista', { departamento: 'salud', dia: MANANA });

const pintar = (tareas: Tarea[], direccion = '/') => pintarTareas(tareas, { direccion }).usuaria;

const pulsar = (usuaria: ReturnType<typeof pintar>, nombre: string | RegExp) =>
  usuaria.click(screen.getByRole('button', { name: nombre }));
const buscarLinea = () => screen.getByRole('textbox', { name: /^Apunta algo/ });

async function pasarAManana() {
  const usuaria = pintar([crear('Regar'), CITA]);
  await pulsar(usuaria, 'Cambiar día y hora: Regar');
  await pulsar(usuaria, 'Mañana');
  expect(enLaCajita().getByText(FRASE)).toBeVisible();
  return usuaria;
}

describe('al cambiar de día', () => {
  it('«Dejarla» la deja donde está', async () => {
    const usuaria = await pasarAManana();
    await pulsar(usuaria, 'Dejarla');
    expect(buscarCajita()).toBeNull();
    expect(screen.getByRole('button', { name: /^Domingo 3/ })).toHaveAccessibleName(
      /Agenda y hogar/,
    );
  });

  it('«A las 18:00» la mueve al hueco, y deshacer la devuelve a su día', async () => {
    const usuaria = await pasarAManana();
    await pulsar(usuaria, 'A las 18:00');
    expect(enLaCajita().getByText('Regar, a mañana, de 18:00 a 19:00')).toBeVisible();

    await pulsar(usuaria, 'Deshacer');
    expect(screen.getByText('17:00 a 18:00')).toBeVisible();
  });

  it('también se acorta ahí mismo, hasta que deja de chocar', async () => {
    const usuaria = pintar([crear('Regar', { hora: '16:30', duracion: 120 }), CITA]);
    await pulsar(usuaria, 'Cambiar día y hora: Regar');
    await pulsar(usuaria, 'Mañana');
    await pulsar(usuaria, 'Otra hora');
    await pulsar(usuaria, '30 min');
    expect(enLaCajita().getByText('Regar, a mañana, de 16:30 a 17:00')).toBeVisible();
  });

  it('«Otra hora» deja elegirla ahí mismo', async () => {
    const usuaria = await pasarAManana();
    await pulsar(usuaria, 'Otra hora');
    await usuaria.click(enLaCajita().getByRole('button', { name: 'Inicio: 17:00' }));
    await usuaria.clear(enLaCajita().getByRole('combobox', { name: 'Inicio' }));
    await usuaria.type(enLaCajita().getByRole('combobox', { name: 'Inicio' }), '20{Enter}');
    expect(enLaCajita().getByText('Regar, a mañana, de 20:00 a 21:00')).toBeVisible();
  });
});

it('al apuntar, guarda y avisa ahí mismo', async () => {
  const usuaria = pintar([{ ...CITA, dia: HOY }]);
  await usuaria.type(buscarLinea(), 'regar de 17:30 a 18:30{Enter}');
  expect(screen.getByText(FRASE)).toBeVisible();

  await pulsar(usuaria, 'A las 18:00');
  expect(screen.queryByText(FRASE)).toBeNull();
  expect(screen.getByText('Apuntado para hoy, con Vera')).toBeVisible();
  expect(screen.getByText('18:00', { exact: false, selector: 'li *' })).toBeVisible();
});

it('si lo recién apuntado se cambia de día, el choque sale una sola vez', async () => {
  const usuaria = pintar([CITA]);
  await usuaria.type(buscarLinea(), 'regar de 17:30 a 18:30{Enter}');
  await pulsar(usuaria, 'Cambiar día y hora: Regar');
  await pulsar(usuaria, 'Mañana');

  expect(screen.getAllByText(FRASE)).toHaveLength(1);
  expect(screen.queryByText(/^Apuntado para/)).toBeNull();
});

it('al apuntar, también se puede dejar igual', async () => {
  const usuaria = pintar([{ ...CITA, dia: HOY }]);
  await usuaria.type(buscarLinea(), 'regar de 17:30 a 18:30{Enter}');
  await pulsar(usuaria, 'Dejarla');

  expect(screen.queryByText(FRASE)).toBeNull();
  expect(screen.getByText('Apuntado para hoy, con Vera')).toBeVisible();
});

it('en la ficha, avisa al cambiar la hora y enseña con qué choca', async () => {
  const usuaria = pintar([crear('Regar', { hora: '12:30' }), { ...CITA, dia: HOY }]);
  await pulsar(usuaria, 'Regar');
  const ficha = within(screen.getByRole('region', { name: 'La tarea' }));
  await usuaria.click(ficha.getByRole('button', { name: /^Hora/ }));
  await pulsar(usuaria, 'Inicio: 12:30');
  const inicio = screen.getByRole('combobox', { name: 'Inicio' });
  await usuaria.clear(inicio);
  await usuaria.type(inicio, '17:30{Enter}');
  expect(screen.getByText(FRASE)).toBeInTheDocument();
  expect(ficha.getByText('Choca con una cita con Emma')).toBeInTheDocument();

  await pulsar(usuaria, 'A las 18:00');
  await waitFor(() => expect(ficha.queryByText(/^Choca con/)).toBeNull());
  expect(screen.queryByText(FRASE)).toBeNull();
});

it('lo pendiente de otros días también avisa al pasarlo a hoy', async () => {
  const usuaria = pintar([
    crear('Regar', { dia: '2027-01-01' }),
    crear('Barrer', { dia: '2027-01-01', hora: undefined, duracion: undefined }),
    { ...CITA, dia: HOY },
  ]);
  await pulsar(usuaria, 'Tienes 2 cosas pendientes de otros días');
  await pulsar(usuaria, 'Pasar todas a hoy');
  expect(enLaCajita().getByText('Dos cosas, a hoy')).toBeVisible();
});

it('si choca otro día, lo dice; y si no hay hueco, no propone hora', () => {
  render(
    <AvisoDeChoque
      choque={{ con: CITA, dia: MANANA, mejorHora: undefined }}
      tarea={crear('Regar', { repeticion: 'dia' })}
      hoy={HOY}
      alDejarla={vi.fn<() => void>()}
      alCambiarLaHora={vi.fn<(hora: string) => void>()}
    />,
  );
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Mañana, de 17:00 a 18:00 ya tienes una cita con Emma.',
  );
  expect(screen.getAllByRole('button')).toEqual([
    screen.getByRole('button', { name: 'Dejarla igual' }),
  ]);
});

describe('el calendario de cada uno', () => {
  const REGAR = crear('Regar', { dia: MANANA });

  it('el de Kiro lo enseña todo, con filtro y con la marca de lo que choca', () => {
    pintar([REGAR, CITA], '/calendario');

    expect(screen.getByRole('gridcell', { name: /^Domingo 3 / })).toHaveAccessibleName(
      'Domingo 3 de enero: Regar (choca), Cita (choca)',
    );
    expect(screen.queryByRole('link', { name: 'Ver todo' })).toBeNull();
  });

  it('el de otro solo enseña lo suyo, sin filtro, y lo que se apunta es suyo', async () => {
    const usuaria = pintar([REGAR, CITA], `/calendario?desde=hogar&dia=${MANANA}`);

    expect(screen.getByText('Vera', { selector: 'p *' })).toBeVisible();
    expect(screen.queryByRole('button', { name: /Emma/ })).toBeNull();
    expect(screen.getByRole('gridcell', { name: /^Domingo 3 / })).toHaveAccessibleName(
      'Domingo 3 de enero: Regar (choca)',
    );
    await usuaria.type(buscarLinea(), 'dentista{Enter}');
    expect(screen.getByText('Apuntado para mañana, con Vera')).toBeVisible();

    await usuaria.click(screen.getByRole('link', { name: 'Ver todo' }));
    expect(screen.getByRole('gridcell', { name: /^Domingo 3 / })).toHaveAccessibleName(/Cita/);
  });
});
