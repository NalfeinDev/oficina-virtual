import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buscarRetratos } from '../../../pruebas/buscar-retratos';
import { ConConsultas } from '../../../pruebas/con-consultas';
import { PanelDeTareas } from '../PanelDeTareas';
import { ApuntarRapido } from './ApuntarRapido';

vi.mock(import('../datos/inventadas'), () => ({ crearTareasInventadas: () => [] }));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-02T11:00:00Z') });
});
afterEach(() => {
  vi.useRealTimers();
});

function Oficina() {
  const [estaAbierto, setEstaAbierto] = useState(false);
  return (
    <MemoryRouter>
      <ConConsultas>
        <input aria-label="Otro campo" />
        <ApuntarRapido estaAbierto={estaAbierto} hayPanel={false} alAbrirOCerrar={setEstaAbierto} />
        <PanelDeTareas departamento="coordinacion" alApuntar={() => setEstaAbierto(true)} />
      </ConConsultas>
    </MemoryRouter>
  );
}

const buscarCampo = () => screen.getByRole('textbox', { name: 'Qué hay que hacer y cuándo' });
const buscarPieza = (nombre: string) =>
  screen.getByRole('button', { name: new RegExp(`^${nombre}: `) });
const leerPiezas = () =>
  ['Con', 'Día', 'Hora', 'Repetir'].map((nombre) =>
    buscarPieza(nombre).getAttribute('aria-label')?.replace(`${nombre}: `, ''),
  );

async function abrirYEscribir(frase = '') {
  const usuaria = userEvent.setup();
  render(<Oficina />);
  await usuaria.click(screen.getByRole('button', { name: 'Apuntar' }));
  await waitFor(() => expect(buscarCampo()).toHaveFocus());
  if (frase) await usuaria.keyboard(frase);
  return usuaria;
}

describe('mientras escribe', () => {
  it('enseña lo que ha entendido y la cara del agente', async () => {
    await abrirYEscribir('dentista el martes a las 5');

    expect(leerPiezas()).toEqual(['Emma', 'Mar 5 ene', '17:00', 'Una vez']);
    expect(buscarRetratos(screen.getByRole('dialog'))).toEqual(['emma']);
  });

  it('sin escribir nada es de Kiro y no tiene día', async () => {
    await abrirYEscribir();

    expect(leerPiezas()).toEqual(['Kiro', 'Algún día', 'Sin hora', 'Una vez']);
  });

  it('no deja que el navegador mande el texto a su corrector', async () => {
    await abrirYEscribir();

    expect(buscarCampo()).toHaveAttribute('spellcheck', 'false');
  });
});

async function corregir(pieza: string, opcion: string) {
  const usuaria = await abrirYEscribir('dentista el martes a las 5');
  await usuaria.click(buscarPieza(pieza));
  await usuaria.click(screen.getByRole('button', { name: opcion }));
  expect(buscarPieza(pieza)).toHaveFocus();
  expect(buscarPieza(pieza)).toHaveAttribute('aria-expanded', 'false');
}

describe('se corrige con un toque', () => {
  it.each([
    ['Con', 'Leo, Gastos y ahorro', ['Leo', 'Mar 5 ene', '17:00', 'Una vez']],
    ['Día', 'Mañana', ['Emma', 'Mañana', '17:00', 'Una vez']],
    ['Día', 'Algún día', ['Emma', 'Algún día', 'Sin hora', 'Una vez']],
    ['Hora', 'Mejor a las 05:00', ['Emma', 'Mar 5 ene', '05:00', 'Una vez']],
    ['Hora', 'Sin hora', ['Emma', 'Mar 5 ene', 'Sin hora', 'Una vez']],
    ['Repetir', 'Cada semana', ['Emma', 'Mar 5 ene', '17:00', 'Cada semana']],
  ])('%s → %s', async (pieza, opcion, quedan) => {
    await corregir(pieza, opcion);

    expect(leerPiezas()).toEqual(quedan);
  });

  it('se puede elegir otro día y otra hora', async () => {
    const usuaria = await abrirYEscribir('dentista');
    await usuaria.click(buscarPieza('Hora'));
    fireEvent.change(screen.getByLabelText('Otra hora'), { target: { value: '18:15' } });
    expect(leerPiezas()).toEqual(['Emma', 'Hoy', '18:15', 'Una vez']);

    await usuaria.click(buscarPieza('Día'));
    fireEvent.change(screen.getByLabelText('Otro día'), { target: { value: '2027-02-01' } });
    expect(leerPiezas()).toEqual(['Emma', 'Lun 1 feb', '18:15', 'Una vez']);

    fireEvent.change(screen.getByLabelText('Otro día'), { target: { value: '' } });
    expect(leerPiezas()).toEqual(['Emma', 'Algún día', 'Sin hora', 'Una vez']);
  });

  it('lo que se repite puede volver a ser una vez', async () => {
    const usuaria = await abrirYEscribir('regar cada semana');
    await usuaria.click(buscarPieza('Repetir'));
    await usuaria.click(screen.getByRole('button', { name: 'Una vez' }));

    expect(leerPiezas()).toEqual(['Vera', 'Hoy', 'Sin hora', 'Una vez']);
  });

  it('una pieza se cierra al volver a tocarla', async () => {
    const usuaria = await abrirYEscribir();
    await usuaria.click(buscarPieza('Con'));
    expect(screen.getByRole('group', { name: 'Con quién' })).toBeVisible();

    await usuaria.click(buscarPieza('Con'));
    expect(screen.queryByRole('group')).toBeNull();
  });
});

describe('al dar a Enter', () => {
  it('la apunta, lo dice y queda listo para otra', async () => {
    const usuaria = await abrirYEscribir('regar las plantas hoy');
    await usuaria.click(buscarPieza('Con'));
    await usuaria.type(buscarCampo(), '{Enter}');

    expect(screen.getByText('Apuntado con Vera. Hoy.')).toBeVisible();
    expect(screen.queryByRole('group')).toBeNull();
    expect(buscarCampo()).toHaveValue('');
    expect(buscarCampo()).toHaveFocus();

    await usuaria.keyboard('pensar en el verano{Enter}');
    expect(screen.getByText('Apuntado con Kiro. Algún día.')).toBeVisible();

    await usuaria.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.getByRole('button', { name: /^Hecha: Regar las plantas/ })).toBeVisible();
  });

  it('se puede deshacer', async () => {
    const usuaria = await abrirYEscribir('regar las plantas hoy{Enter}');

    await usuaria.click(screen.getByRole('button', { name: 'Deshacer' }));
    await usuaria.click(screen.getByRole('button', { name: 'Cerrar' }));

    expect(screen.queryByRole('button', { name: /^Hecha/ })).toBeNull();
  });

  it('si solo hay fecha, pide el texto sin borrar lo escrito', async () => {
    const usuaria = await abrirYEscribir('mañana{Enter}');
    expect(screen.getByText('Falta decir qué hay que hacer.')).toBeVisible();
    expect(buscarCampo()).toHaveValue('mañana');

    await usuaria.keyboard(' pan');
    expect(screen.queryByText('Falta decir qué hay que hacer.')).toBeNull();
  });

  it('la próxima vez respeta el agente que ella ha elegido', async () => {
    const usuaria = await abrirYEscribir('comprar lana');
    expect(leerPiezas()[0]).toBe('Nora');
    await usuaria.click(buscarPieza('Con'));
    await usuaria.click(screen.getByRole('button', { name: 'Vera, Agenda y hogar' }));
    await usuaria.type(buscarCampo(), '{Enter}');

    await usuaria.type(buscarCampo(), 'lanas de colores');

    expect(leerPiezas()[0]).toBe('Vera');
  });
});

const buscarDialogo = () => screen.queryByRole('dialog');

describe('la tecla N', () => {
  it('abre desde cualquier sitio, sin escribir la letra', async () => {
    render(<Oficina />);
    await userEvent.keyboard('n');

    await waitFor(() => expect(buscarCampo()).toHaveFocus());
    expect(buscarCampo()).toHaveValue('');
    await userEvent.keyboard('n');
    expect(within(screen.getByRole('dialog')).getByRole('textbox')).toHaveValue('n');
  });

  it('no hace nada mientras se escribe ni con Control', async () => {
    render(<Oficina />);
    await userEvent.type(screen.getByLabelText('Otro campo'), 'n');
    expect(buscarDialogo()).toBeNull();

    screen.getByLabelText('Otro campo').blur();
    await userEvent.keyboard('{Control>}n{/Control}m');
    expect(buscarDialogo()).toBeNull();
  });
});
