import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ConConsultas } from '../../../pruebas/con-consultas';
import { simularPreferenciaDeMovimiento } from '../../../pruebas/movimiento-de-prueba';
import { crearTarea } from '../datos/cambios';
import { crearTareasInventadas } from '../datos/inventadas';
import { PaginaDelMes } from '../mes/PaginaDelMes';
import { PanelDeTareas } from '../PanelDeTareas';
import type { TareaNueva } from '../tarea';
import { AvisoDeChoque } from './AvisoDeChoque';

vi.mock(import('../datos/inventadas'));

const HOY = '2027-01-02';
const MANANA = '2027-01-03';
const FRASE = 'De 17:00 a 18:00 ya tienes una cita con Emma.';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${HOY}T11:00:00Z`) });
  simularPreferenciaDeMovimiento(false);
});
afterEach(() => {
  vi.useRealTimers();
});

const crear = (texto: string, datos: Partial<TareaNueva> = {}) =>
  crearTarea({
    texto,
    departamento: 'hogar',
    dia: HOY,
    hora: '17:00',
    duracion: 60,
    repeticion: undefined,
    ...datos,
  });
const CITA = crear('Dentista', { departamento: 'salud', dia: MANANA });

function pintar(tareas: ReturnType<typeof crear>[], direccion = '/') {
  vi.mocked(crearTareasInventadas).mockReturnValue(tareas);
  render(
    <ConConsultas>
      <MemoryRouter initialEntries={[direccion]}>
        {direccion === '/' ? (
          <PanelDeTareas departamento="coordinacion" alApuntar={vi.fn<() => void>()} />
        ) : (
          <PaginaDelMes />
        )}
      </MemoryRouter>
    </ConConsultas>,
  );
  return userEvent.setup();
}

const pulsar = (usuaria: ReturnType<typeof pintar>, nombre: string | RegExp) =>
  usuaria.click(screen.getByRole('button', { name: nombre }));

async function pasarAManana() {
  const usuaria = pintar([crear('Regar'), CITA]);
  await pulsar(usuaria, 'Cambiar día y hora: Regar');
  await pulsar(usuaria, 'Mañana');
  expect(screen.getByText(FRASE)).toBeVisible();
  return usuaria;
}

describe('al cambiar de día', () => {
  it('«Dejarla igual» la deja donde está, y aún se puede deshacer', async () => {
    const usuaria = await pasarAManana();
    await pulsar(usuaria, 'Dejarla igual');
    expect(screen.queryByText(FRASE)).toBeNull();
    expect(screen.getByText('Regar, a mañana')).toBeVisible();

    await pulsar(usuaria, 'Deshacer');
    expect(screen.getByRole('button', { name: 'Regar' })).toBeVisible();
  });

  it('«Mejor a las 18:00» la mueve al hueco, y deshacer la devuelve a su día', async () => {
    const usuaria = await pasarAManana();
    await pulsar(usuaria, 'Mejor a las 18:00');
    expect(screen.getByText('Regar, a las 18:00')).toBeVisible();

    await pulsar(usuaria, 'Deshacer');
    expect(screen.getByText('17:00 a 18:00')).toBeVisible();
  });
});

it('al apuntar, guarda y avisa ahí mismo', async () => {
  const usuaria = pintar([{ ...CITA, dia: HOY }]);
  await usuaria.type(screen.getByRole('textbox'), 'regar de 17:30 a 18:30{Enter}');
  expect(screen.getByText(FRASE)).toBeVisible();

  await pulsar(usuaria, 'Mejor a las 18:00');
  expect(screen.queryByText(FRASE)).toBeNull();
  expect(screen.getByText('Apuntado con Vera. Hoy, 18:00 a 19:00.')).toBeVisible();
});

it('si lo recién apuntado se cambia de día, el choque sale una sola vez', async () => {
  const usuaria = pintar([CITA]);
  await usuaria.type(screen.getByRole('textbox'), 'regar de 17:30 a 18:30{Enter}');
  await pulsar(usuaria, 'Cambiar día y hora: Regar');
  await pulsar(usuaria, 'Mañana');

  expect(screen.getAllByText(FRASE)).toHaveLength(1);
  expect(screen.queryByText(/^Apuntado con/)).toBeNull();
});

it('al apuntar, también se puede dejar igual', async () => {
  const usuaria = pintar([{ ...CITA, dia: HOY }]);
  await usuaria.type(screen.getByRole('textbox'), 'regar de 17:30 a 18:30{Enter}');
  await pulsar(usuaria, 'Dejarla igual');

  expect(screen.queryByText(FRASE)).toBeNull();
  expect(screen.getByText('Apuntado con Vera. Hoy, 17:30 a 18:30.')).toBeVisible();
});

it('en la ficha, avisa al cambiar la hora y enseña con qué choca', async () => {
  const usuaria = pintar([crear('Regar', { hora: '12:30' }), { ...CITA, dia: HOY }]);
  await pulsar(usuaria, 'Regar');
  const ficha = within(screen.getByRole('region', { name: 'La tarea' }));
  await usuaria.click(ficha.getByRole('button', { name: /^Cuándo/ }));
  const inicio = screen.getByRole('combobox', { name: 'Inicio' });
  await usuaria.clear(inicio);
  await usuaria.type(inicio, '17:30{Enter}');
  expect(screen.getByText(FRASE)).toBeInTheDocument();
  expect(ficha.getByText('Choca con una cita con Emma')).toBeInTheDocument();

  await usuaria.click(screen.getByRole('button', { name: 'Mejor a las 18:00', hidden: true }));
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
  expect(screen.getByText(FRASE)).toBeVisible();
  await pulsar(usuaria, 'Dejarla igual');
  expect(screen.getByText(/, a hoy$/)).toBeVisible();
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

    expect(screen.getByText('Vera')).toBeVisible();
    expect(screen.queryByRole('button', { name: /Emma/ })).toBeNull();
    expect(screen.getByRole('gridcell', { name: /^Domingo 3 / })).toHaveAccessibleName(
      'Domingo 3 de enero: Regar (choca)',
    );
    await usuaria.type(screen.getByRole('textbox'), 'dentista{Enter}');
    expect(screen.getByText(/^Apuntado con Vera/)).toBeVisible();

    await usuaria.click(screen.getByRole('link', { name: 'Ver todo' }));
    expect(screen.getByRole('gridcell', { name: /^Domingo 3 / })).toHaveAccessibleName(/Cita/);
  });
});
