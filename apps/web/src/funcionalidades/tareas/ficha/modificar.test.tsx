import { juntarId } from '@oficina/contratos/tareas/id-de-tarea';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { simularPreferenciaDeMovimiento } from '../../../pruebas/movimiento-de-prueba';
import {
  buscarCajita,
  crear,
  enLaCajita,
  HOY,
  MEDIODIA,
  pintarTareas,
} from '../../../pruebas/tareas-de-prueba';
import type { Tarea } from '../tarea';
import { MS_DE_GUARDADO } from './Guardado';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: MEDIODIA });
  simularPreferenciaDeMovimiento(false);
});
afterEach(() => {
  vi.useRealTimers();
});

function abrir(datos: Partial<Tarea> = {}) {
  const tarea = crear('Regar', datos);
  const id = datos.repeticion ? juntarId(tarea.id, HOY) : tarea.id;
  return pintarTareas([tarea], { direccion: `/?tarea=${id}` }).usuaria;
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
    await pulsar(usuaria, 'Otra');
    await usuaria.type(screen.getByRole('combobox', { name: 'Inicio' }), '17{Enter}');
    expect(buscarBoton(/^Hora:.*17:00/)).toBeInTheDocument();
    expect(enLaCajita().getByText('Regar, a las 17:00')).toBeVisible();

    await usuaria.click(buscarBoton(/^Hora/));
    await pulsar(usuaria, 'Quitar la hora');
    expect(buscarBoton('Añadir hora')).toBeVisible();
    await pulsar(usuaria, 'Deshacer');
    expect(buscarBoton(/^Hora:.*17:00/)).toBeInTheDocument();
  });

  it('la repetición se pone y se quita, para todas', async () => {
    const usuaria = abrir();
    await pulsar(usuaria, 'Repetir');
    await pulsar(usuaria, 'Semana');
    expect(buscarFicha().getByText('Todos los sábados')).toBeInTheDocument();
    await pulsar(usuaria, 'lunes');
    expect(buscarFicha().getByText('Todos los lunes y sábados')).toBeInTheDocument();

    await pulsar(usuaria, 'No');
    await usuaria.keyboard('{Escape}');
    await waitFor(() => expect(buscarBoton('Repetir')).toBeVisible());
  });

  it('el departamento cambia al momento, con aviso y deshacer', async () => {
    const usuaria = abrir();
    await pulsar(usuaria, /^Departamento/);
    await pulsar(usuaria, /^Hugo/);
    expect(buscarBoton(/^Departamento.*Hugo/)).toBeVisible();
    expect(enLaCajita().getByText('Regar, con Hugo')).toBeVisible();

    await pulsar(usuaria, 'Deshacer');
    expect(buscarBoton(/^Departamento.*Vera/)).toBeVisible();
  });
});

describe('si se repite', () => {
  it('cambia solo esa, y desde la cajita, todas', async () => {
    const usuaria = abrir({ repeticion: 'semana' });
    await usuaria.type(buscarTexto(), ' todo{Enter}');
    expect(buscarTexto()).toHaveValue('Regar todo');
    expect(enLaCajita().getByText('Cambiada la de hoy')).toBeVisible();

    await pulsar(usuaria, 'Cambiar todas');
    expect(enLaCajita().getByText('Cambiadas todas')).toBeVisible();
    expect(buscarTexto()).toHaveValue('Regar todo');
    expect(buscarFicha().getByText('Todos los sábados')).toBeVisible();
  });

  it('la cajita se puede cerrar sin cambiar las demás', async () => {
    const usuaria = abrir({ repeticion: 'semana' });
    await usuaria.type(buscarTexto(), ' todo{Enter}');
    await usuaria.keyboard('{Escape}');
    expect(buscarCajita()).toBeNull();
    expect(buscarTexto()).toHaveValue('Regar todo');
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
  expect(enLaCajita().getByText('Duplicada: Regar')).toBeVisible();
  expect(buscarFicha().getByText('Poca agua')).toBeVisible();
  expect(buscarFicha().getByText('La apuntaste hoy.')).toBeVisible();
  expect(buscarBoton(/^Hecha: /)).toHaveAttribute('aria-pressed', 'false');

  await pulsar(usuaria, 'Deshacer');
  expect(buscarFicha().getByText('La apuntaste el 28 de diciembre.')).toBeVisible();
});
