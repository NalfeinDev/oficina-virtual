import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ConConsultas } from '../../../pruebas/con-consultas';
import { crearTarea } from '../datos/cambios';
import { crearTareasInventadas } from '../datos/inventadas';
import { PaginaDelMes } from '../mes/PaginaDelMes';
import { PanelDeTareas } from '../PanelDeTareas';
import type { TareaNueva } from '../tarea';

vi.mock(import('../datos/inventadas'));

const HOY = '2027-01-02';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${HOY}T11:00:00Z`) });
  simularVentana({ esEstrecha: false });
});
afterEach(() => {
  vi.useRealTimers();
});

function simularVentana({ esEstrecha }: { esEstrecha: boolean }) {
  vi.stubGlobal('matchMedia', (consulta: string) =>
    Object.assign(new EventTarget(), { matches: !consulta.includes('max-width') || esEstrecha }),
  );
}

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

async function abrir(tarea: ReturnType<typeof crear>, nombre = tarea.texto) {
  vi.mocked(crearTareasInventadas).mockReturnValue([tarea]);
  render(
    <ConConsultas>
      <MemoryRouter>
        <PanelDeTareas departamento="coordinacion" alApuntar={vi.fn<() => void>()} />
      </MemoryRouter>
    </ConConsultas>,
  );
  const usuaria = userEvent.setup();
  await usuaria.click(screen.getByRole('button', { name: nombre }));
  return usuaria;
}

const buscarFicha = () => within(screen.getByRole('dialog', { name: 'La tarea' }));
const esperarAQueSeCierre = () =>
  waitFor(() => expect(screen.queryByRole('dialog', { name: 'La tarea' })).toBeNull());

describe('la ficha', () => {
  it.each([false, true])('se abre al pinchar la tarea; en el móvil: %s', async (esEstrecha) => {
    simularVentana({ esEstrecha });
    const usuaria = await abrir(crear('Regar'));
    expect(buscarFicha().getByRole('textbox', { name: 'Qué hay que hacer' })).toHaveValue('Regar');

    await usuaria.keyboard('{Escape}');
    await esperarAQueSeCierre();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Regar' })).toHaveFocus());
  });

  it('el texto y las notas se guardan al escribir, pero nunca sin texto', async () => {
    const usuaria = await abrir(crear('Regar'));
    const texto = buscarFicha().getByRole('textbox', { name: 'Qué hay que hacer' });
    await usuaria.type(texto, ' todo{Enter}');
    await usuaria.type(buscarFicha().getByRole('textbox', { name: 'Notas' }), 'con cuidado');
    expect(screen.getByRole('button', { name: 'Regar todo', hidden: true })).toBeVisible();
    expect(screen.getByText('con cuidado', { selector: 'span' })).toBeVisible();

    await usuaria.clear(texto);
    await usuaria.tab();
    expect(texto).toHaveValue('Regar todo');
  });

  it('las notas no pasan de 500 caracteres', async () => {
    await abrir(crear('Regar'));
    const notas = buscarFicha().getByPlaceholderText('Añadir una nota');
    expect(notas).toHaveAttribute('maxlength', '500');
  });

  it('se añade la hora de fin y se cambia el resto ahí mismo', async () => {
    const usuaria = await abrir(crear('Regar', { hora: '17:00' }));
    const ficha = buscarFicha();
    await usuaria.click(ficha.getByRole('button', { name: 'Añadir hora de fin' }));
    await usuaria.type(ficha.getByRole('combobox', { name: 'Fin' }), '18{Enter}');
    expect(ficha.getByRole('button', { name: 'Hora: 17:00 a 18:00' })).toBeVisible();

    await usuaria.click(ficha.getByRole('button', { name: 'Con: Vera' }));
    await usuaria.click(ficha.getByRole('button', { name: /^Hugo/ }));
    expect(ficha.getByRole('button', { name: 'Con: Hugo' })).toBeVisible();

    await usuaria.click(ficha.getByRole('button', { name: 'Repetir: Una vez' }));
    await usuaria.click(ficha.getByRole('button', { name: 'Cada semana' }));
    expect(ficha.getByText(/^Se repite/)).toBeVisible();
  });

  it('Esc cierra primero la lista de horas y luego la ficha, sin quitar la hora', async () => {
    const usuaria = await abrir(crear('Regar', { hora: '17:00', duracion: 60 }));
    await usuaria.click(buscarFicha().getByRole('button', { name: /^Hora/ }));
    const fin = buscarFicha().getByRole('combobox', { name: 'Fin' });
    await usuaria.click(fin);
    await usuaria.keyboard('{Escape}');
    expect(fin).toHaveValue('18:00');

    await usuaria.keyboard('{Escape}');
    await esperarAQueSeCierre();
    expect(screen.getByText('17:00 a 18:00')).toBeVisible();
  });

  it('de lo discreto, enseña el detalle', async () => {
    await abrir(crear('Dentista', { departamento: 'salud', hora: '17:00' }), 'Cita');
    expect(buscarFicha().getByDisplayValue('Dentista')).toBeVisible();
  });

  it('desde la ficha se cambia de día', async () => {
    const usuaria = await abrir(crear('Regar'));
    await usuaria.click(buscarFicha().getByRole('button', { name: 'Día: Hoy' }));
    await usuaria.click(screen.getByRole('button', { name: 'Mañana' }));
    expect(screen.getByText('Regar, a mañana')).toBeVisible();
  });

  it('«Hecha» la marca y la cierra, y se puede volver atrás', async () => {
    const usuaria = await abrir(crear('Regar'));
    await usuaria.click(buscarFicha().getByRole('button', { name: 'Hecha' }));
    await esperarAQueSeCierre();
    await usuaria.click(screen.getByRole('button', { name: /^Llevas 1 de 1/ }));
    await usuaria.click(screen.getByRole('button', { name: 'Regar' }));
    expect(buscarFicha().queryByRole('button', { name: /^Día/ })).toBeNull();

    await usuaria.click(buscarFicha().getByRole('button', { name: 'Volver a pendiente' }));
    expect(screen.getByRole('region', { name: 'Lo siguiente' })).toBeVisible();
  });

  it('se borra con aviso, y se puede deshacer', async () => {
    const usuaria = await abrir(crear('Regar'));
    await usuaria.click(buscarFicha().getByRole('button', { name: 'Borrar' }));
    expect(screen.getByText('Borrado: Regar')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Regar' })).toBeNull();

    await usuaria.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(screen.getByRole('button', { name: 'Regar' })).toBeVisible();
  });

  it('al borrar una que se repite, pregunta', async () => {
    const usuaria = await abrir(crear('Regar', { repeticion: 'semana' }));
    await usuaria.click(buscarFicha().getByRole('button', { name: 'Borrar' }));
    await usuaria.click(screen.getByRole('button', { name: 'Todas' }));
    expect(screen.getByText('Borrado: Regar')).toBeVisible();
  });
});

it('en el mes, pinchar una tarea abre la misma ficha sin cambiar el día elegido', async () => {
  vi.mocked(crearTareasInventadas).mockReturnValue([crear('Regar', { dia: '2027-01-07' })]);
  render(
    <ConConsultas>
      <MemoryRouter>
        <PaginaDelMes />
      </MemoryRouter>
    </ConConsultas>,
  );
  fireEvent.click(screen.getByText('Regar'));

  await waitFor(() => expect(buscarFicha().getByDisplayValue('Regar')).toBeVisible());
  expect(screen.getByRole('gridcell', { selected: true, hidden: true })).toHaveAccessibleName(
    /^Sábado 2 /,
  );
});
