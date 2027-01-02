import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ConConsultas } from '../../../pruebas/con-consultas';
import { simularPreferenciaDeMovimiento } from '../../../pruebas/movimiento-de-prueba';
import { crearTarea } from '../datos/cambios';
import { crearTareasInventadas } from '../datos/inventadas';
import { PanelDeTareas } from '../PanelDeTareas';
import type { Tarea } from '../tarea';
import { MS_DE_GUARDADO } from './Guardado';

vi.mock(import('../datos/inventadas'));

const HOY = '2027-01-02';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${HOY}T11:00:00Z`) });
  simularPreferenciaDeMovimiento(false);
});
afterEach(() => {
  vi.useRealTimers();
});

function abrir(datos: Partial<Tarea> = {}) {
  const tarea = {
    ...crearTarea({
      texto: 'Regar',
      departamento: 'hogar',
      dia: HOY,
      hora: undefined,
      duracion: undefined,
      repeticion: undefined,
      ...datos,
    }),
    ...datos,
  };
  vi.mocked(crearTareasInventadas).mockReturnValue([tarea]);
  render(
    <ConConsultas>
      <MemoryRouter initialEntries={[`/?tarea=${tarea.id}`]}>
        <PanelDeTareas departamento="coordinacion" alApuntar={vi.fn<() => void>()} />
      </MemoryRouter>
    </ConConsultas>,
  );
  return userEvent.setup();
}

const buscarFicha = () => within(screen.getByRole('region', { name: 'La tarea' }));
const buscarBoton = (nombre: string | RegExp) =>
  buscarFicha().getByRole('button', { name: nombre });
const buscarTexto = () => buscarFicha().getByRole('textbox', { name: 'Qué hay que hacer' });
const pulsar = (usuaria: ReturnType<typeof abrir>, nombre: string | RegExp) =>
  usuaria.click(screen.getByRole('button', { name: nombre }));

describe('el texto', () => {
  it('se guarda al salir, con un «Guardado» que se va solo', async () => {
    const usuaria = abrir();
    expect(screen.queryByText('Guardado')).toBeNull();
    await usuaria.type(buscarTexto(), ' todo{Enter}');
    expect(buscarFicha().getByRole('heading', { name: 'Regar todo' })).toBeInTheDocument();
    expect(screen.getByText('Guardado')).toBeVisible();
    await waitFor(() => expect(screen.queryByText('Guardado')).toBeNull(), {
      timeout: MS_DE_GUARDADO * 2,
    });
  });

  it('con Esc se queda como estaba, sin salir de la ficha', async () => {
    const usuaria = abrir();
    await usuaria.type(buscarTexto(), ' todo{Escape}');
    expect(buscarTexto()).toHaveValue('Regar');
    expect(screen.queryByText('Guardado')).toBeNull();
  });

  it('no puede quedarse vacío: vuelve el que había', async () => {
    const usuaria = abrir();
    await usuaria.clear(buscarTexto());
    await usuaria.tab();
    expect(buscarTexto()).toHaveValue('Regar');
  });

  it('va en una sola línea aunque se pegue en varias', () => {
    abrir();
    fireEvent.change(buscarTexto(), { target: { value: 'Regar\ntodo' } });
    expect(buscarTexto()).toHaveValue('Regar todo');
  });
});

describe('la descripción', () => {
  it('se añade, se cambia con sus saltos de línea y se quita', async () => {
    const usuaria = abrir();
    await pulsar(usuaria, 'Añadir descripción');
    const campo = buscarFicha().getByRole('textbox', { name: 'Descripción' });
    expect(campo).toHaveFocus();
    expect(campo).toHaveAttribute('maxlength', '500');
    await usuaria.type(campo, 'Con cuidado{Enter}y poca agua');
    await usuaria.tab();
    expect(buscarFicha().getByText(/Con cuidado\s+y poca agua/)).toBeVisible();

    await pulsar(usuaria, 'Cambiar la descripción');
    await usuaria.clear(buscarFicha().getByRole('textbox', { name: 'Descripción' }));
    await usuaria.tab();
    expect(buscarBoton('Añadir descripción')).toBeVisible();
  });

  it('con Esc se queda como estaba', async () => {
    const usuaria = abrir({ descripcion: 'Poca agua' });
    await pulsar(usuaria, 'Cambiar la descripción');
    await usuaria.keyboard(' y sol{Escape}');
    expect(buscarFicha().getByText('Poca agua')).toBeVisible();
  });
});

describe('los demás datos', () => {
  it('la hora se añade, se quita y se deshace', async () => {
    const usuaria = abrir();
    await pulsar(usuaria, 'Añadir hora');
    await usuaria.type(screen.getByRole('combobox', { name: 'Inicio' }), '17{Enter}');
    expect(buscarFicha().getByText('Sábado 2 de enero, a las 17:00')).toBeInTheDocument();
    expect(screen.getByText('Regar, a las 17:00')).toBeVisible();

    await pulsar(usuaria, 'Sin hora');
    expect(buscarFicha().getByText('Sábado 2 de enero')).toBeInTheDocument();
    await usuaria.click(screen.getByRole('button', { name: 'Deshacer', hidden: true }));
    expect(buscarFicha().getByText('Sábado 2 de enero, a las 17:00')).toBeInTheDocument();
  });

  it('la repetición se pone y se quita, para todas y sin preguntar', async () => {
    const usuaria = abrir();
    await pulsar(usuaria, 'Repetir');
    await pulsar(usuaria, 'Cada semana');
    expect(buscarFicha().getByText('Cada semana, los sábados')).toBeVisible();

    await pulsar(usuaria, /^Se repite/);
    await pulsar(usuaria, 'Una vez');
    expect(buscarBoton('Repetir')).toBeVisible();
    expect(screen.queryByText('¿Solo esta o todas?')).toBeNull();
  });

  it('el departamento cambia al momento, con aviso y deshacer', async () => {
    const usuaria = abrir();
    await pulsar(usuaria, /^Departamento/);
    await pulsar(usuaria, /^Hugo/);
    expect(buscarBoton(/^Departamento.*Hugo/)).toBeVisible();
    expect(screen.getByText('Regar, con Hugo')).toBeVisible();

    await pulsar(usuaria, 'Deshacer');
    expect(buscarBoton(/^Departamento.*Vera/)).toBeVisible();
  });
});

describe('si se repite, pregunta', () => {
  it.each([
    ['Solo esta', false],
    ['Todas', true],
  ])('«%s»', async (respuesta, sigueRepitiendose) => {
    const usuaria = abrir({ repeticion: 'semana' });
    await usuaria.type(buscarTexto(), ' todo{Enter}');
    await pulsar(usuaria, respuesta);
    expect(buscarTexto()).toHaveValue('Regar todo');
    expect(buscarFicha().queryByText('Cada semana, los sábados') !== null).toBe(sigueRepitiendose);
  });

  it('si no contesta, no cambia nada', async () => {
    const usuaria = abrir({ repeticion: 'semana' });
    await usuaria.type(buscarTexto(), ' todo{Enter}');
    expect(screen.getByRole('dialog', { name: '¿Solo esta o todas?' })).toBeVisible();
    await usuaria.keyboard('{Escape}');
    expect(buscarTexto()).toHaveValue('Regar');
  });
});

it('una hecha también se cambia, y se puede dejar pendiente', async () => {
  const usuaria = abrir({ hechaEl: HOY });
  expect(buscarFicha().queryByRole('button', { name: 'Repetir' })).toBeNull();
  await usuaria.type(buscarTexto(), ' todo{Enter}');
  expect(buscarBoton(/^Hecha: Regar todo/)).toHaveAttribute('aria-pressed', 'true');

  await usuaria.click(buscarBoton(/^Hecha: /));
  expect(buscarBoton(/^Hecha: /)).toHaveAttribute('aria-pressed', 'false');
});

it('«Duplicar» abre la copia, sin lo que solo es de la primera, y se deshace', async () => {
  const usuaria = abrir({ descripcion: 'Poca agua', hechaEl: HOY, apuntadaEl: '2026-12-28' });
  await pulsar(usuaria, 'Duplicar');
  expect(screen.getByText('Duplicada: Regar')).toBeVisible();
  expect(buscarFicha().getByText('Poca agua')).toBeVisible();
  expect(buscarFicha().getByText('La apuntaste hoy.')).toBeVisible();
  expect(buscarBoton(/^Hecha: /)).toHaveAttribute('aria-pressed', 'false');

  await pulsar(usuaria, 'Deshacer');
  expect(buscarFicha().getByText('La apuntaste el 28 de diciembre.')).toBeVisible();
});
