import { type Departamento, DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FICHAS_DE_DEPARTAMENTOS } from '../compartido/departamentos/departamentos';
import { ConConsultas } from '../pruebas/con-consultas';
import { simularVentanaEstrecha } from '../pruebas/ventana-estrecha';
import { PanelDeDepartamento } from './PanelDeDepartamento';

const alApuntar = vi.fn<() => void>();

function Oficina({ alEmpezar }: { alEmpezar?: Departamento }) {
  const [elegido, setElegido] = useState<Departamento | undefined>(alEmpezar);
  return (
    <ConConsultas>
      <button type="button" onClick={() => setElegido('salud')}>
        Ir a salud
      </button>
      <button type="button" onClick={() => setElegido('gastos')}>
        Ir a gastos
      </button>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- hace de escena */}
      <div role="application" tabIndex={0} onPointerUp={() => setElegido('hogar')} />
      <PanelDeDepartamento
        elegido={elegido}
        alApuntar={alApuntar}
        alCerrar={() => setElegido(undefined)}
      />
    </ConConsultas>
  );
}

const buscarPanel = () => screen.queryByRole('dialog');

it.each(DEPARTAMENTOS)('el de %s dice su nombre, su agente y sus tareas', (id) => {
  render(<Oficina alEmpezar={id} />);
  const { nombre, avatar } = FICHAS_DE_DEPARTAMENTOS[id];
  const panel = screen.getByRole('dialog', { name: nombre });

  expect(panel).toHaveAccessibleDescription(`Con ${avatar}`);
  expect(within(panel).getByRole('tab', { name: 'Hoy', selected: true })).toBeVisible();
});

it('sin departamento elegido no hay panel', () => {
  render(<Oficina />);

  expect(buscarPanel()).not.toBeInTheDocument();
});

it('desde un botón el foco va al panel, y al cerrarlo vuelve', async () => {
  const usuaria = userEvent.setup();
  render(<Oficina />);
  await usuaria.click(screen.getByRole('button', { name: 'Ir a salud' }));
  await waitFor(() => expect(buscarPanel()).toHaveFocus());

  await usuaria.click(screen.getByRole('button', { name: 'Cerrar el panel' }));

  await waitFor(() => expect(buscarPanel()).not.toBeInTheDocument());
  expect(screen.getByRole('button', { name: 'Ir a salud' })).toHaveFocus();
});

it('desde la escena el foco se queda en ella', async () => {
  const usuaria = userEvent.setup();
  render(<Oficina />);
  await usuaria.click(screen.getByRole('application'));

  expect(await screen.findByRole('dialog', { name: 'Agenda y hogar' })).toBeInTheDocument();
  expect(screen.getByRole('application')).toHaveFocus();
});

it('al elegir otro departamento cambia el contenido del mismo panel', async () => {
  const usuaria = userEvent.setup();
  render(<Oficina alEmpezar="salud" />);
  const panel = buscarPanel();
  await usuaria.click(screen.getByRole('button', { name: 'Ir a gastos' }));

  expect(buscarPanel()).toBe(panel);
  expect(panel).toHaveAccessibleName('Gastos y ahorro');
  await waitFor(() => expect(panel).toHaveFocus());
});

it('si la página se repinta, el panel sigue igual y no le quita el foco a nadie', async () => {
  const usuaria = userEvent.setup();
  const { rerender } = render(<Oficina alEmpezar="salud" />);
  const panel = buscarPanel();
  await usuaria.tab();
  const conFoco = document.activeElement;

  rerender(<Oficina alEmpezar="salud" />);

  expect(buscarPanel()).toBe(panel);
  expect(panel).toHaveAccessibleName('Salud y bienestar');
  expect(conFoco).toHaveFocus();
});

it('abierto desde su dirección no toma el foco, y al cerrarlo no salta a ningún sitio', async () => {
  const usuaria = userEvent.setup();
  render(<Oficina alEmpezar="salud" />);
  expect(document.body).toHaveFocus();

  await usuaria.click(screen.getByRole('button', { name: 'Cerrar el panel' }));

  await waitFor(() => expect(buscarPanel()).not.toBeInTheDocument());
  expect(document.body).toHaveFocus();
});

it('si el foco se ha ido a otro sitio, al cerrar el panel se queda donde está', async () => {
  const usuaria = userEvent.setup();
  render(<Oficina />);
  await usuaria.click(screen.getByRole('button', { name: 'Ir a salud' }));
  await waitFor(() => expect(buscarPanel()).toHaveFocus());
  screen.getByRole('application').focus();

  await act(async () => screen.getByRole('button', { name: 'Cerrar el panel' }).click());

  await waitFor(() => expect(buscarPanel()).not.toBeInTheDocument());
  expect(screen.getByRole('application')).toHaveFocus();
});

it('si cambia el departamento con el foco ya dentro del panel, el foco no se mueve', async () => {
  const usuaria = userEvent.setup();
  render(<Oficina />);
  await usuaria.click(screen.getByRole('button', { name: 'Ir a salud' }));
  await waitFor(() => expect(buscarPanel()).toHaveFocus());
  await usuaria.tab();
  const cerrar = screen.getByRole('button', { name: 'Cerrar el panel' });
  expect(cerrar).toHaveFocus();

  fireEvent.click(screen.getByRole('button', { name: 'Ir a gastos' }));

  expect(buscarPanel()).toHaveAccessibleName('Gastos y ahorro');
  expect(cerrar).toHaveFocus();
});

const LARGO = { scrollHeight: 400 };
const buscarTirador = () => screen.getByRole('button', { name: 'Ver el panel entero' });

async function abrirCon({ scrollHeight }: { scrollHeight: number }) {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private readonly avisar: () => void) {}
      observe = () => this.avisar();
      disconnect = () => {};
    },
  );
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(scrollHeight);
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(200);
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(260);
  HTMLElement.prototype.setPointerCapture = vi.fn<HTMLElement['setPointerCapture']>();
  render(<Oficina alEmpezar="salud" />);
  return screen.findByRole('dialog');
}
const arrastrar = (desde: number, hasta: number) => {
  fireEvent.pointerDown(buscarTirador(), { clientY: desde, pointerId: 1 });
  fireEvent.pointerMove(buscarTirador(), { clientY: hasta });
};
const soltar = (donde: number) => {
  fireEvent.pointerUp(buscarTirador(), { clientY: donde });
  fireEvent.click(buscarTirador());
};

describe('en el móvil, si el mensaje no cabe', () => {
  beforeEach(simularVentanaEstrecha);
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('si cabe entero no hay tirador', async () => {
    await abrirCon({ scrollHeight: 200 });

    expect(screen.queryByRole('button', { name: 'Ver el panel entero' })).toBeNull();
  });

  it('se sube y se baja pulsando el tirador', async () => {
    await abrirCon(LARGO);
    const usuaria = userEvent.setup();

    await usuaria.click(buscarTirador());
    expect(buscarTirador()).toHaveAttribute('aria-expanded', 'true');
    await usuaria.click(screen.getByRole('button', { name: 'Apuntar' }));
    expect(alApuntar).toHaveBeenCalledOnce();
    await usuaria.click(buscarTirador());
    expect(screen.queryByRole('button', { name: 'Apuntar' })).toBeNull();
    expect(buscarTirador()).toHaveAttribute('aria-expanded', 'false');
  });

  it('sigue al dedo, y al soltarlo se queda arriba o abajo', async () => {
    const panel = await abrirCon(LARGO);

    arrastrar(500, 400);
    expect(panel.style.maxHeight).toContain('360px');
    soltar(400);
    expect(panel.style.maxHeight).toBe('');
    expect(buscarTirador()).toHaveAttribute('aria-expanded', 'true');

    arrastrar(100, 200);
    soltar(200);
    expect(buscarTirador()).toHaveAttribute('aria-expanded', 'false');
  });

  it('moverlo sin haberlo cogido no hace nada', async () => {
    const panel = await abrirCon(LARGO);

    fireEvent.pointerMove(buscarTirador(), { clientY: 100 });
    fireEvent.pointerUp(buscarTirador(), { clientY: 100 });

    expect(panel.style.maxHeight).toBe('');
    expect(buscarTirador()).toHaveAttribute('aria-expanded', 'false');
  });

  it('al pasar a otro departamento vuelve a su altura', async () => {
    await abrirCon(LARGO);
    fireEvent.click(buscarTirador());

    fireEvent.click(screen.getByRole('button', { name: 'Ir a gastos' }));

    expect(buscarTirador()).toHaveAttribute('aria-expanded', 'false');
  });
});
