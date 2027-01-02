import { render, screen, waitFor, within } from '@testing-library/react';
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
const buscarGlobo = () => within(screen.getByRole('dialog', { name: 'Apuntar' }));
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
  await usuaria.click(buscarGlobo().getByRole('button', { name: opcion }));
  expect(buscarPieza(pieza)).toHaveFocus();
  expect(buscarPieza(pieza)).toHaveAttribute('aria-expanded', 'false');
}

describe('se corrige con un toque', () => {
  it.each([
    ['Con', 'Leo, Gastos y ahorro', ['Leo', 'Mar 5 ene', '17:00', 'Una vez']],
    ['Día', 'Mañana', ['Emma', 'Mañana', '17:00', 'Una vez']],
    ['Día', 'Algún día', ['Emma', 'Algún día', 'Sin hora', 'Una vez']],
    ['Repetir', 'Cada semana', ['Emma', 'Mar 5 ene', '17:00', 'Cada semana']],
  ])('%s → %s', async (pieza, opcion, quedan) => {
    await corregir(pieza, opcion);

    expect(leerPiezas()).toEqual(quedan);
  });

  it('se puede elegir otro día y otra hora', async () => {
    const usuaria = await abrirYEscribir('dentista');
    await usuaria.click(buscarPieza('Hora'));
    await usuaria.type(screen.getByRole('combobox', { name: 'Inicio' }), '1815{Enter}');
    expect(leerPiezas()).toEqual(['Emma', 'Hoy', '18:15', 'Una vez']);

    await usuaria.click(buscarPieza('Día'));
    await usuaria.click(screen.getByRole('button', { name: 'Mes siguiente' }));
    await usuaria.click(screen.getByRole('gridcell', { name: /^Lunes 1 de febrero/ }));
    expect(leerPiezas()).toEqual(['Emma', 'Lun 1 feb', '18:15', 'Una vez']);

    await usuaria.click(buscarPieza('Día'));
    await usuaria.click(buscarGlobo().getByRole('button', { name: 'Algún día' }));
    expect(leerPiezas()).toEqual(['Emma', 'Algún día', 'Sin hora', 'Una vez']);
  });

  it('el fin se elige de la lista, con su duración, y se mueve con el inicio', async () => {
    const usuaria = await abrirYEscribir('dentista mañana a las 5');
    await usuaria.click(buscarPieza('Hora'));
    const fin = screen.getByRole('combobox', { name: 'Fin' });
    await usuaria.click(fin);
    await usuaria.click(screen.getByRole('option', { name: '18:00 (1 h)' }));
    expect(buscarPieza('Hora')).toHaveAccessibleName('Hora: 17:00 a 18:00');

    const inicio = screen.getByRole('combobox', { name: 'Inicio' });
    await usuaria.clear(inicio);
    await usuaria.type(inicio, '19');
    await usuaria.tab();
    expect(buscarPieza('Hora')).toHaveAccessibleName('Hora: 19:00 a 20:00');

    await usuaria.click(screen.getByRole('button', { name: '1 h' }));
    expect(buscarPieza('Hora')).toHaveAccessibleName('Hora: 19:00');
    await usuaria.click(screen.getByRole('button', { name: '30 min' }));
    expect(buscarPieza('Hora')).toHaveAccessibleName('Hora: 19:00 a 19:30');
    await usuaria.click(screen.getByRole('button', { name: 'Sin hora' }));
    expect(buscarPieza('Hora')).toHaveAccessibleName('Hora: Sin hora');
    expect(fin).toBeDisabled();
  });

  it.each([
    ['Inicio', 'a ratos', 'Escríbela así: 17:30.'],
    ['Fin', '16:00', 'Tiene que ser después de las 17:00.'],
    ['Fin', '17:00', 'Tiene que ser después de las 17:00.'],
  ])('en %s, «%s» no vale y lo explica', async (campo, escrito, error) => {
    const usuaria = await abrirYEscribir('dentista mañana de 5 a 6');
    await usuaria.click(buscarPieza('Hora'));
    const entrada = screen.getByRole('combobox', { name: campo });
    await usuaria.clear(entrada);
    await usuaria.type(entrada, `${escrito}{Enter}`);

    expect(screen.getByText(error)).toBeVisible();
    expect(buscarPieza('Hora')).toHaveAccessibleName('Hora: 17:00 a 18:00');
  });

  it.each([
    ['De la mañana', '05:00'],
    ['De la tarde', '17:00'],
  ])('si escribe una hora de madrugada, pregunta: %s', async (respuesta, hora) => {
    const usuaria = await abrirYEscribir('dentista mañana a las 10');
    await usuaria.click(buscarPieza('Hora'));
    const inicio = screen.getByRole('combobox', { name: 'Inicio' });
    await usuaria.clear(inicio);
    await usuaria.type(inicio, '5{Enter}');
    expect(screen.getByText('¿De la mañana o de la tarde?')).toBeVisible();
    expect(buscarPieza('Hora')).toHaveAccessibleName('Hora: 10:00');

    await usuaria.click(screen.getByRole('button', { name: respuesta }));
    expect(buscarPieza('Hora')).toHaveAccessibleName(`Hora: ${hora}`);
    expect(screen.queryByText('¿De la mañana o de la tarde?')).toBeNull();
  });

  it('al vaciar el inicio, se queda sin hora; con Esc, como estaba', async () => {
    const usuaria = await abrirYEscribir('dentista mañana a las 10');
    await usuaria.click(buscarPieza('Hora'));
    const inicio = screen.getByRole('combobox', { name: 'Inicio' });
    await usuaria.type(inicio, '{Backspace}{Escape}{Escape}');
    expect(inicio).toHaveValue('10:00');
    await usuaria.clear(inicio);
    await usuaria.tab();
    expect(buscarPieza('Hora')).toHaveAccessibleName('Hora: Sin hora');
  });

  it('al vaciar el fin, se quita', async () => {
    const usuaria = await abrirYEscribir('dentista mañana de 5 a 6');
    await usuaria.click(buscarPieza('Hora'));
    await usuaria.clear(screen.getByRole('combobox', { name: 'Fin' }));
    await usuaria.tab();

    expect(buscarPieza('Hora')).toHaveAccessibleName('Hora: 17:00');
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

const buscarDescripcion = () => screen.getByRole('textbox', { name: 'Descripción' });

describe('la descripción', () => {
  it('es opcional, salta de línea con Enter y se guarda con la tarea', async () => {
    const usuaria = await abrirYEscribir('regar las plantas hoy');
    expect(buscarDescripcion()).toHaveAttribute('maxlength', '500');
    await usuaria.type(buscarDescripcion(), 'Poca agua{Enter}y sol');
    expect(buscarDescripcion()).toHaveValue('Poca agua\ny sol');

    await usuaria.type(buscarCampo(), '{Enter}');
    expect(buscarDescripcion()).toHaveValue('');
    await usuaria.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.getByText('Poca agua')).toBeVisible();
  });

  it('también se puede apuntar con el botón', async () => {
    const usuaria = await abrirYEscribir('regar las plantas hoy');
    await usuaria.click(buscarGlobo().getByRole('button', { name: 'Apuntar' }));
    expect(screen.getByText('Apuntado con Vera. Hoy.')).toBeVisible();
  });
});

it('el ejemplo se distingue de algo escrito', async () => {
  await abrirYEscribir();
  expect(buscarCampo()).toHaveAttribute('placeholder', 'Por ejemplo: dentista mañana a las 5');
});

it('se cierra con Esc o volviendo a pulsar el botón, sin perder lo escrito', async () => {
  const usuaria = await abrirYEscribir('regar');
  await usuaria.keyboard('{Escape}');
  await waitFor(() => expect(buscarDialogo()).toBeNull());
  const boton = screen.getByRole('button', { name: 'Apuntar' });
  await waitFor(() => expect(boton).toHaveFocus());

  await usuaria.click(boton);
  expect(buscarCampo()).toHaveValue('regar');
  await usuaria.click(boton);
  await waitFor(() => expect(buscarDialogo()).toBeNull());
});

describe('la tecla N', () => {
  it('abre desde cualquier sitio, sin escribir la letra', async () => {
    render(<Oficina />);
    await userEvent.keyboard('n');

    await waitFor(() => expect(buscarCampo()).toHaveFocus());
    expect(buscarCampo()).toHaveValue('');
    await userEvent.keyboard('n');
    expect(buscarCampo()).toHaveValue('n');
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
