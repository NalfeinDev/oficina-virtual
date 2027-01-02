import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buscarRetratos } from '../../../pruebas/buscar-retratos';
import { ConTareas, MEDIODIA } from '../../../pruebas/tareas-de-prueba';
import { oficinaSimulada } from '../../../pruebas/tareas-simuladas';
import { MS_DEL_AVISO } from '../mover/AvisoDeMover';
import { ApuntarRapido } from './ApuntarRapido';
import { PREGUNTA } from './barra';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: MEDIODIA });
});
afterEach(() => {
  vi.useRealTimers();
});

function Oficina({ hayPanel = false }) {
  return (
    <MemoryRouter>
      <ConTareas>
        <input aria-label="Otro campo" />
        <ApuntarRapido hayPanel={hayPanel} />
      </ConTareas>
    </MemoryRouter>
  );
}

const buscarReposo = () => screen.getByRole('button', { name: PREGUNTA });
const buscarCampo = () => screen.getByRole('textbox', { name: 'Qué hay que hacer y cuándo' });
const buscarBarra = () => {
  const barra = document.querySelector<HTMLElement>('[data-slot="barra"]');
  if (!barra) throw new Error('No está la barra');
  return barra;
};
const buscarPieza = (nombre: string) =>
  screen.getByRole('button', { name: new RegExp(`^${nombre}: `) });
const leerPiezas = () =>
  ['Con', 'Día', 'Hora', 'Repetir'].map((nombre) =>
    buscarPieza(nombre).getAttribute('aria-label')?.replace(`${nombre}: `, ''),
  );
const buscarDescripcion = () => screen.getByRole('textbox', { name: 'Descripción' });

async function abrirYEscribir(frase = '') {
  const usuaria = userEvent.setup();
  render(<Oficina />);
  await usuaria.click(buscarReposo());
  await waitFor(() => expect(buscarCampo()).toHaveFocus());
  if (frase) await usuaria.keyboard(frase);
  return usuaria;
}

describe('mientras escribe', () => {
  it('enseña lo que ha entendido, con la cara de su agente', async () => {
    await abrirYEscribir('dentista el martes a las 5');

    expect(leerPiezas()).toEqual(['Emma', 'Mar 5 ene', '17:00', 'Una sola vez.']);
    expect(buscarRetratos(buscarPieza('Con'))).toEqual(['emma']);
  });

  it('sin escribir nada es de Kiro y para hoy', async () => {
    await abrirYEscribir();

    expect(leerPiezas()).toEqual(['Kiro', 'Hoy', 'Sin hora', 'Una sola vez.']);
  });

  it('no deja que el navegador mande el texto a su corrector', async () => {
    await abrirYEscribir();

    expect(buscarCampo()).toHaveAttribute('spellcheck', 'false');
  });

  it('el ejemplo se distingue de algo escrito', async () => {
    await abrirYEscribir();
    expect(buscarCampo()).toHaveAttribute('placeholder', 'Por ejemplo: dentista a las 5');
  });
});

describe('se corrige con un toque', () => {
  it.each([
    ['Con', 'Leo, Gastos y ahorro', ['Leo', 'Mar 5 ene', '17:00', 'Una sola vez.']],
    ['Día', 'Mañana', ['Emma', 'Mañana', '17:00', 'Una sola vez.']],
    ['Día', 'Algún día', ['Emma', 'Algún día', 'Sin hora', 'Una sola vez.']],
    ['Hora', 'Quitar la hora', ['Emma', 'Mar 5 ene', 'Sin hora', 'Una sola vez.']],
  ])('%s → %s', async (pieza, opcion, quedan) => {
    const usuaria = await abrirYEscribir('dentista el martes a las 5');
    await usuaria.click(buscarPieza(pieza));
    await usuaria.click(screen.getByRole('button', { name: opcion }));

    expect(leerPiezas()).toEqual(quedan);
    expect(buscarPieza(pieza)).toHaveFocus();
  });

  it('otra hora se escribe, y al volver se ve en su etiqueta', async () => {
    const usuaria = await abrirYEscribir('dentista');
    await usuaria.click(buscarPieza('Hora'));
    await usuaria.click(screen.getByRole('button', { name: 'Otra' }));
    await usuaria.type(screen.getByRole('combobox', { name: 'Inicio' }), '1815{Enter}');
    expect(leerPiezas()).toEqual(['Emma', 'Hoy', '18:15', 'Una sola vez.']);
  });

  it('el día también se elige en el mes', async () => {
    const usuaria = await abrirYEscribir('dentista');
    await usuaria.click(buscarPieza('Día'));
    await usuaria.click(screen.getByRole('button', { name: 'Mes siguiente' }));
    await usuaria.click(screen.getByRole('gridcell', { name: /^Lunes 1 de febrero/ }));
    expect(leerPiezas()).toEqual(['Emma', 'Lun 1 feb', 'Sin hora', 'Una sola vez.']);
  });

  it('el fin se pone con la duración o de la lista, y se mueve con el inicio', async () => {
    const usuaria = await abrirYEscribir('dentista mañana a las 5');
    await usuaria.click(buscarPieza('Hora'));
    await usuaria.click(screen.getByRole('button', { name: '¿Hasta qué hora?' }));
    await usuaria.click(screen.getByRole('option', { name: '18:00' }));
    expect(screen.getByRole('button', { name: 'Fin: 18:00' })).toBeVisible();

    await usuaria.click(screen.getByRole('button', { name: '1 h' }));
    expect(screen.queryByRole('button', { name: /^Fin/ })).toBeNull();
    await usuaria.click(screen.getByRole('button', { name: '30 min' }));
    await usuaria.click(screen.getByRole('button', { name: 'Inicio: 17:00' }));
    const inicio = screen.getByRole('combobox', { name: 'Inicio' });
    await usuaria.clear(inicio);
    await usuaria.type(inicio, '19{Enter}');
    expect(buscarPieza('Hora')).toHaveAccessibleName('Hora: 19:00 a 19:30');
  });

  it.each([
    ['Inicio: 17:00', 'a ratos', 'Escríbela así: 17:30.'],
    ['Fin: 18:00', '16:00', 'Tiene que ser después de las 17:00.'],
    ['Fin: 18:00', 'a ratos', 'Escríbela así: 17:30.'],
  ])('en «%s», «%s» no vale y lo explica', async (cual, escrito, error) => {
    const usuaria = await abrirYEscribir('dentista mañana de 5 a 6');
    await usuaria.click(buscarPieza('Hora'));
    await usuaria.click(screen.getByRole('button', { name: cual }));
    const campo = screen.getByRole('combobox');
    await usuaria.clear(campo);
    await usuaria.type(campo, `${escrito}{Enter}`);
    expect(screen.getByText(error)).toBeVisible();

    await usuaria.keyboard('{Escape}{Escape}');
    expect(buscarPieza('Hora')).toHaveAccessibleName('Hora: 17:00 a 18:00');
  });

  it('el fin también se escribe; y vaciar el inicio no cambia nada', async () => {
    const usuaria = await abrirYEscribir('dentista mañana a la 1');
    await usuaria.click(buscarPieza('Hora'));
    await usuaria.click(screen.getByRole('button', { name: '¿Hasta qué hora?' }));
    await usuaria.type(screen.getByRole('combobox', { name: 'Fin' }), '14:15{Enter}');
    expect(screen.getByRole('button', { name: 'Fin: 14:15' })).toBeVisible();

    await usuaria.click(screen.getByRole('button', { name: 'Inicio: 13:00' }));
    await usuaria.clear(screen.getByRole('combobox', { name: 'Inicio' }));
    await usuaria.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Inicio: 13:00' })).toBeVisible();
  });

  it('al vaciar el fin, se quita', async () => {
    const usuaria = await abrirYEscribir('dentista mañana de 5 a 6');
    await usuaria.click(buscarPieza('Hora'));
    await usuaria.click(screen.getByRole('button', { name: 'Fin: 18:00' }));
    await usuaria.clear(screen.getByRole('combobox', { name: 'Fin' }));
    await usuaria.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: '¿Hasta qué hora?' })).toBeVisible();
  });

  it.each([
    ['De la mañana', '05:00'],
    ['De la tarde', '17:00'],
  ])('si escribe una hora de madrugada, pregunta: %s', async (respuesta, hora) => {
    const usuaria = await abrirYEscribir('dentista mañana a las 10');
    await usuaria.click(buscarPieza('Hora'));
    await usuaria.click(screen.getByRole('button', { name: 'Inicio: 10:00' }));
    const inicio = screen.getByRole('combobox', { name: 'Inicio' });
    await usuaria.clear(inicio);
    await usuaria.type(inicio, '5{Enter}');
    expect(screen.getByText('¿De la mañana o de la tarde?')).toBeVisible();

    await usuaria.click(screen.getByRole('button', { name: respuesta }));
    expect(buscarPieza('Hora')).toHaveAccessibleName(`Hora: ${hora}`);
  });

  it('cada cuánto se repite, qué días y hasta cuándo', async () => {
    const usuaria = await abrirYEscribir('regar');
    await usuaria.click(buscarPieza('Repetir'));
    await usuaria.click(screen.getByRole('button', { name: 'Semana' }));
    await usuaria.click(screen.getByRole('button', { name: 'lunes' }));
    expect(screen.getByText('Todos los lunes y sábados')).toBeVisible();
    await usuaria.click(screen.getByRole('button', { name: 'sábados' }));
    await usuaria.click(screen.getByRole('button', { name: 'lunes' }));
    expect(screen.getByText('Todos los lunes')).toBeVisible();

    await usuaria.click(screen.getByRole('button', { name: /^Hasta/ }));
    await usuaria.click(screen.getByRole('gridcell', { name: /^Domingo 31 de enero/ }));
    expect(screen.getByText('Todos los lunes, hasta el 31 de enero')).toBeVisible();
    await usuaria.click(screen.getByRole('button', { name: /^Hasta/ }));
    await usuaria.click(screen.getByRole('button', { name: 'Sin fin' }));
    expect(screen.getByText('Todos los lunes')).toBeVisible();

    await usuaria.click(screen.getByRole('button', { name: 'Mes' }));
    await usuaria.click(screen.getByRole('button', { name: 'El primer lunes' }));
    expect(screen.getByText('El primer lunes de cada mes')).toBeVisible();
    await usuaria.click(screen.getByRole('button', { name: 'No' }));
    expect(screen.getByText('Una sola vez.')).toBeVisible();
  });

  it('Esc en un selector vuelve a las etiquetas, sin cerrar la barra', async () => {
    const usuaria = await abrirYEscribir('regar');
    await usuaria.click(buscarPieza('Con'));
    expect(screen.queryByRole('button', { name: /^Día: / })).toBeNull();
    await usuaria.keyboard('{Escape}');
    expect(buscarPieza('Con')).toHaveFocus();
    expect(buscarBarra()).toHaveAttribute('data-abierta');
  });
});

function dejarPasarElAviso() {
  act(() => {
    vi.advanceTimersByTime(MS_DEL_AVISO);
  });
}

describe('al dar a Enter', () => {
  it('la apunta, lo dice y queda listo para otra', async () => {
    const usuaria = await abrirYEscribir('regar las plantas hoy');
    await usuaria.type(buscarDescripcion(), 'Poca agua{Enter}y sol');
    expect(buscarDescripcion()).toHaveValue('Poca agua\ny sol');
    await usuaria.type(buscarCampo(), '{Enter}');

    expect(screen.getByText('Apuntado para hoy, con Vera')).toBeVisible();
    expect(buscarCampo()).toHaveValue('');
    expect(buscarDescripcion()).toHaveValue('');
    expect(buscarCampo()).toHaveFocus();

    await usuaria.keyboard('pensar en el verano algún día{Enter}');
    expect(screen.getByText('Apuntado para algún día, con Kiro')).toBeVisible();
  });

  it('se puede deshacer', async () => {
    const usuaria = await abrirYEscribir('regar las plantas hoy{Enter}');
    await usuaria.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(screen.queryByText(/^Apuntado/)).toBeNull();
  });

  it('también con el botón', async () => {
    const usuaria = await abrirYEscribir('regar las plantas hoy');
    await usuaria.click(screen.getByRole('button', { name: 'Apuntar' }));
    expect(screen.getByText('Apuntado para hoy, con Vera')).toBeVisible();
  });

  it('el aviso espera mientras se mira, y después se va solo', async () => {
    await abrirYEscribir('regar hoy');
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    fireEvent.click(screen.getByRole('button', { name: 'Apuntar' }));
    const deshacer = screen.getByRole('button', { name: 'Deshacer' });

    fireEvent.pointerEnter(deshacer);
    fireEvent.focus(deshacer);
    dejarPasarElAviso();
    expect(screen.getByText(/^Apuntado/)).toBeVisible();

    fireEvent.blur(deshacer);
    fireEvent.pointerEnter(deshacer);
    fireEvent.pointerLeave(deshacer);
    dejarPasarElAviso();
    expect(screen.queryByText(/^Apuntado/)).toBeNull();
  });

  it('si choca con otra, lo dice ahí mismo y propone otra hora', async () => {
    const usuaria = await abrirYEscribir('regar de 17:00 a 18:00{Enter}');
    await usuaria.keyboard('barrer de 17:30 a 18:30{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('De 17:00 a 18:00 ya tienes «Regar».');

    await usuaria.click(screen.getByRole('button', { name: 'Mejor a las 18:00' }));
    expect(screen.getByText('Apuntado para hoy, con Vera')).toBeVisible();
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
    await waitFor(() => expect(oficinaSimulada.aprendido).toMatchObject({ lana: 'hogar' }));
  });
});

describe('abrir y cerrar', () => {
  it('con el teclado del móvil a la vista, se pone encima', async () => {
    const visible = Object.assign(new EventTarget(), { scale: 1, height: 500, offsetTop: 0 });
    vi.stubGlobal('visualViewport', visible);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800);
    await abrirYEscribir();
    expect(buscarBarra().parentElement).toHaveStyle({ bottom: '308px' });
    vi.restoreAllMocks();
  });

  it('se encoge con Esc y conserva lo escrito', async () => {
    const usuaria = await abrirYEscribir('regar');
    await usuaria.keyboard('{Escape}');
    expect(buscarBarra()).not.toHaveAttribute('data-abierta');
    expect(buscarCampo()).toHaveValue('regar');

    await usuaria.click(buscarCampo());
    expect(buscarBarra()).toHaveAttribute('data-abierta');
  });

  it('se encoge al pulsar fuera, pero no en lo suyo', async () => {
    const usuaria = await abrirYEscribir('regar');
    await usuaria.click(buscarDescripcion());
    expect(buscarBarra()).toHaveAttribute('data-abierta');
    await usuaria.click(screen.getByLabelText('Otro campo'));
    expect(buscarBarra()).not.toHaveAttribute('data-abierta');

    await usuaria.type(buscarCampo(), '{Enter}');
    expect(buscarBarra()).toHaveAttribute('data-abierta');
  });

  it('con un panel abierto no estorba', async () => {
    const usuaria = userEvent.setup();
    const { rerender } = render(<Oficina />);
    await usuaria.click(buscarReposo());
    await waitFor(() => expect(buscarCampo()).toHaveFocus());
    rerender(<Oficina hayPanel />);
    expect(buscarBarra()).not.toHaveAttribute('data-abierta');
    expect(buscarBarra().parentElement).toHaveClass('hidden');
  });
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

  it('no hace nada mientras se escribe, con Control ni con un panel abierto', async () => {
    const { rerender } = render(<Oficina />);
    await userEvent.type(screen.getByLabelText('Otro campo'), 'n');
    screen.getByLabelText('Otro campo').blur();
    await userEvent.keyboard('{Control>}n{/Control}m');
    expect(buscarReposo()).toBeVisible();

    rerender(<Oficina hayPanel />);
    await userEvent.keyboard('n');
    expect(screen.queryByRole('textbox', { name: 'Qué hay que hacer y cuándo' })).toBeNull();
  });
});
