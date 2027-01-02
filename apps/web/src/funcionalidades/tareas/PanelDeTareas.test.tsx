import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buscarRetratos } from '../../pruebas/buscar-retratos';
import { ConConsultas } from '../../pruebas/con-consultas';
import { simularPreferenciaDeMovimiento } from '../../pruebas/movimiento-de-prueba';
import { crearTarea } from './datos/cambios';
import { crearTareasInventadas } from './datos/inventadas';
import { PanelDeTareas } from './PanelDeTareas';
import type { Tarea, TareaNueva } from './tarea';
import { MS_DEL_GESTO } from './useMarcarTareas';
import { FRASES_DE_LOS_AGENTES } from './vacio/frases';

vi.mock(import('./datos/inventadas'));

const HOY = '2027-01-02';
const JUEVES = '2026-12-31';
const alApuntar = vi.fn<() => void>();

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${HOY}T11:00:00Z`) });
  simularPreferenciaDeMovimiento(true);
});
afterEach(() => {
  vi.useRealTimers();
});

const crear = (texto: string, datos: Partial<TareaNueva> = {}, hechaEl?: string): Tarea => ({
  ...crearTarea({
    texto,
    departamento: 'hogar',
    dia: HOY,
    hora: undefined,
    duracion: undefined,
    repeticion: undefined,
    ...datos,
  }),
  hechaEl,
});

function pintar(tareas: Tarea[], departamento: Departamento = 'coordinacion') {
  vi.mocked(crearTareasInventadas).mockReturnValue(tareas);
  render(
    <ConConsultas>
      <MemoryRouter>
        <PanelDeTareas departamento={departamento} alApuntar={alApuntar} />
      </MemoryRouter>
    </ConConsultas>,
  );
  return userEvent.setup();
}

const buscarBloque = (name: string) => screen.getByRole('region', { name });
const buscarSiguiente = () => screen.queryByRole('button', { name: /^Hecha: / });
const leerSiguiente = () => buscarSiguiente()?.getAttribute('aria-label')?.replace('Hecha: ', '');
const leerFilas = (bloque: HTMLElement) =>
  within(bloque)
    .queryAllByRole('checkbox')
    .map((fila) => fila.getAttribute('aria-label'));
const buscarDia = (nombre: RegExp) => screen.getByRole('button', { name: nombre });
const buscarTarjeta = () => buscarBloque('Pendiente de otros días');
const buscarBarra = () => screen.getByRole('button', { name: /^Llevas / });

describe('el día de hoy', () => {
  it('destaca lo siguiente y deja el resto después, por hora', () => {
    pintar([
      crear('Ordenar'),
      crear('Paseo', { hora: '19:30', departamento: 'mascota', repeticion: 'semana' }),
      crear('Repasar', { hora: '12:30', departamento: 'estudios' }),
      crear('Otro día', { dia: '2027-01-05' }),
    ]);

    expect(leerSiguiente()).toBe('Repasar, 12:30, con Ada');
    expect(buscarRetratos(buscarBloque('Lo siguiente'))).toEqual(['ada']);
    expect(leerFilas(buscarBloque('Después'))).toEqual([
      'Paseo, 19:30 · Cada semana, con Milo',
      'Ordenar, con Vera',
    ]);
    expect(buscarRetratos(buscarBloque('Después'))).toEqual(['milo', 'vera']);
  });

  it('de Salud y Gastos no cuenta el detalle', () => {
    pintar([
      crear('Dentista', { hora: '17:00', departamento: 'salud' }),
      crear('Recibo del agua', { departamento: 'gastos', repeticion: 'mes' }),
    ]);

    expect(leerSiguiente()).toBe('Cita, 17:00, con Emma');
    expect(leerFilas(buscarBloque('Después'))).toEqual(['Algo con Leo, con Leo']);
    expect(screen.queryByText(/Dentista|Recibo/)).toBeNull();
  });

  it('al hacerla sube la siguiente, y el foco no se pierde', async () => {
    const usuaria = pintar([crear('Regar'), crear('Barrer')]);
    buscarSiguiente()?.focus();

    await usuaria.keyboard('{Enter}');

    expect(leerSiguiente()).toBe('Barrer, con Vera');
    expect(screen.queryByRole('region', { name: 'Después' })).toBeNull();
    expect(document.body).not.toHaveFocus();
  });
});

const conNotas = (texto: string, datos = {}) => ({
  ...crear(texto, datos),
  descripcion: `\n${texto}: primera\nsegunda`,
});

describe('cada fila', () => {
  it('lleva el inicio y el fin, o «sin hora»', () => {
    pintar([
      crear('Regar', { hora: '08:00' }),
      crear('Clase', { hora: '17:00', duracion: 60 }),
      crear('Barrer'),
    ]);
    const filas = within(buscarBloque('Después')).getAllByRole('listitem');

    expect(filas[0]).toHaveTextContent(/^17:00a 18:00Clase/);
    expect(filas[1]).toHaveTextContent(/^–sin horaBarrer/);
  });

  it('enseña la primera línea de las descripcion, salvo de lo discreto', () => {
    pintar([conNotas('Regar'), conNotas('Dentista', { departamento: 'salud', hora: '18:00' })]);

    expect(screen.getByText('Regar: primera')).toBeVisible();
    expect(screen.queryByText(/segunda|Dentista/)).toBeNull();
  });
});

describe('lo siguiente, si tiene fin', () => {
  it.each([
    ['11:00', 'Ahora, hasta las 13:00'],
    ['17:00', '17:00 a 19:00'],
  ])('a las 12:00, lo de las %s pone «%s»', (hora, texto) => {
    pintar([crear('Clase', { hora, duracion: 120 })]);

    expect(within(buscarBloque('Lo siguiente')).getByText(texto)).toBeVisible();
  });
});

describe('lo hecho', () => {
  it('va plegado, con su cuenta, y se deshace quitando el tic', async () => {
    const usuaria = pintar([crear('Regar'), crear('Fregar', {}, HOY)]);
    expect(buscarBarra()).toHaveAccessibleName('Llevas 1 de 2');
    expect(screen.queryByRole('checkbox')).toBeNull();

    await usuaria.click(buscarBarra());
    await usuaria.click(screen.getByRole('checkbox', { name: 'Fregar, con Vera', checked: true }));

    expect(leerFilas(buscarBloque('Después'))).toEqual(['Fregar, con Vera']);
    expect(screen.queryByRole('region', { name: 'Lo hecho' })).toBeNull();
  });
});

const contarGestos = () => document.querySelectorAll('[data-celebra]').length;

describe('el gesto del agente al completar', () => {
  it('da un saltito en su sitio y después sube la siguiente', async () => {
    simularPreferenciaDeMovimiento(false);
    const usuaria = pintar([crear('Regar'), crear('Barrer')]);
    vi.useFakeTimers({ shouldAdvanceTime: true, now: new Date(`${HOY}T11:00:00Z`) });

    await usuaria.click(screen.getByRole('button', { name: /^Hecha: Regar/ }));
    expect(contarGestos()).toBe(1);
    expect(buscarSiguiente()).toHaveAttribute('aria-pressed', 'true');
    expect(buscarBarra()).toHaveAccessibleName('Llevas 1 de 2');

    act(() => {
      vi.advanceTimersByTime(MS_DEL_GESTO);
    });
    expect(contarGestos()).toBe(0);
    expect(leerSiguiente()).toBe('Barrer, con Vera');
  });

  it('se puede deshacer a mitad del gesto', async () => {
    simularPreferenciaDeMovimiento(false);
    const usuaria = pintar([crear('Regar')]);

    await usuaria.dblClick(screen.getByRole('button', { name: /^Hecha: / }));

    expect(buscarSiguiente()).toHaveAttribute('aria-pressed', 'false');
    expect(contarGestos()).toBe(0);
  });

  it('con movimiento reducido no hay gesto', async () => {
    const usuaria = pintar([crear('Regar')]);

    await usuaria.click(screen.getByRole('button', { name: /^Hecha: / }));

    expect(contarGestos()).toBe(0);
    expect(buscarSiguiente()).toBeNull();
  });
});

describe('lo pendiente de otros días', () => {
  it.each([
    ['2027-01-01', 'Pendiente de ayer'],
    [JUEVES, 'Pendiente del jueves'],
    ['2026-12-20', 'Pendiente del 20 de diciembre'],
  ])('dice de cuándo era (%s), con el texto tal cual', (dia, cuando) => {
    pintar([crear('La caldera', { dia })]);

    expect(within(buscarTarjeta()).getByText(cuando)).toBeVisible();
    expect(within(buscarTarjeta()).getByRole('button', { name: 'La caldera' })).toBeVisible();
  });

  it('Salud y Gastos, en discreto', () => {
    pintar([crear('Dentista', { dia: JUEVES, departamento: 'salud' })]);
    expect(within(buscarTarjeta()).getByRole('button', { name: 'Algo con Emma' })).toBeVisible();
  });

  it('varias enseñan la más reciente y, al abrir, las demás, que pasan juntas a hoy', async () => {
    const usuaria = pintar([
      crear('Caldera', { dia: JUEVES, hora: '09:00' }),
      crear('Carta', { dia: '2027-01-01' }),
    ]);
    const tarjeta = within(buscarTarjeta());
    expect(tarjeta.getByText('Pendiente de ayer')).toBeVisible();
    expect(tarjeta.queryByRole('listitem')).toBeNull();

    await usuaria.click(
      tarjeta.getByRole('button', { name: 'Tienes 2 cosas pendientes de otros días' }),
    );
    expect(tarjeta.getByRole('listitem')).toHaveTextContent('Calderadel jueves');
    await usuaria.click(tarjeta.getByRole('button', { name: 'Pasar todas a hoy' }));

    expect(leerSiguiente()).toBe('Caldera, con Vera');
    expect(leerFilas(buscarBloque('Después'))).toEqual(['Carta, con Vera']);
    expect(screen.getByText('Dos cosas, a hoy')).toBeVisible();
  });

  it('«Ya la hice» la completa con la fecha en que tocaba, y se deshace', async () => {
    const usuaria = pintar([crear('Caldera', { dia: JUEVES })]);
    await usuaria.click(screen.getByRole('button', { name: 'Ya la hice' }));
    expect(screen.getByText('Caldera, hecha el jueves')).toBeVisible();
    expect(screen.queryByRole('button', { name: /^Llevas/ })).toBeNull();

    await usuaria.click(buscarDia(/^Jueves 31/));
    expect(screen.getByRole('checkbox', { name: 'Caldera, con Vera' })).toBeChecked();
    await usuaria.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(screen.getByRole('button', { name: 'Pasar a hoy' })).toBeVisible();
  });

  it('«Pasar a hoy» la trae, y se deshace', async () => {
    const usuaria = pintar([crear('Caldera', { dia: JUEVES })]);
    await usuaria.click(screen.getByRole('button', { name: 'Pasar a hoy' }));
    expect(leerSiguiente()).toBe('Caldera, con Vera');
    expect(screen.queryByRole('region', { name: 'Pendiente de otros días' })).toBeNull();

    await usuaria.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(buscarTarjeta()).toBeVisible();
  });

  it('«Otro día» abre el calendario', async () => {
    const usuaria = pintar([crear('Caldera', { dia: JUEVES })]);
    await usuaria.click(screen.getByRole('button', { name: 'Otro día' }));
    await usuaria.click(screen.getByRole('button', { name: 'Mañana' }));
    expect(screen.getByText('Caldera, a mañana')).toBeVisible();
  });
});

describe('la semana', () => {
  it('tiene siete días, con hoy elegido y tres puntos como mucho', () => {
    const departamentos = ['hogar', 'salud', 'hogar', 'correo', 'mascota'] as const;
    pintar(departamentos.map((departamento) => crear('Algo', { departamento })));
    const dias = within(screen.getByRole('list', { name: 'La semana' })).getAllByRole('button');
    const hoy = screen.getByRole('button', { current: 'date' });

    expect(dias).toHaveLength(7);
    expect(dias[0]).toHaveAccessibleName('Lunes 28 de diciembre: nada');
    expect(hoy).toHaveAccessibleName(
      'Sábado 2 de enero: Agenda y hogar, Salud y bienestar, Correo personal, Pluto y planes',
    );
    expect(hoy).toHaveAttribute('aria-pressed', 'true');
    expect(hoy.querySelectorAll('[style]')).toHaveLength(3);
  });

  it('al tocar un día pasado, todo lo de abajo es de ese día', async () => {
    const usuaria = pintar([
      crear('Regar'),
      crear('Boceto', { dia: JUEVES }, JUEVES),
      crear('La carta', { dia: JUEVES }),
    ]);

    await usuaria.click(buscarDia(/^Jueves 31/));

    expect(buscarDia(/^Jueves 31/)).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Hiciste una cosa' })).toBeVisible();
    expect(leerFilas(buscarBloque('Lo que llevas hecho'))).toEqual(['Boceto, con Vera']);
    expect(screen.getByText('Pendiente del jueves')).toBeVisible();
    expect(buscarSiguiente()).toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();

    await usuaria.click(buscarDia(/^Sábado 2/));
    expect(leerSiguiente()).toBe('Regar, con Vera');
  });

  it('un día vacío lo cuenta según haya pasado o no', async () => {
    const usuaria = pintar([]);
    await usuaria.click(buscarDia(/^Lunes 28/));
    expect(screen.getByText('Ese día no dejaste nada apuntado.')).toBeVisible();

    await usuaria.click(buscarDia(/^Domingo 3/));
    expect(screen.getByText(`«${FRASES_DE_LOS_AGENTES.coordinacion.diaLibre}»`)).toBeVisible();
  });
});

it.each(['coordinacion', 'hogar'] as const)('desde %s se abre el mes', (departamento) => {
  pintar([], departamento);

  expect(screen.getByRole('link', { name: 'Ver el mes' })).toHaveAttribute(
    'href',
    `/calendario?desde=${departamento}&dia=${HOY}`,
  );
});

describe('apuntar en el panel', () => {
  it('usa el día elegido y se puede deshacer', async () => {
    const usuaria = pintar([]);
    await usuaria.click(buscarDia(/^Domingo 3/));
    const campo = screen.getByRole('textbox', { name: 'Apunta algo para mañana' });

    await usuaria.type(campo, 'regar a las 10');
    expect(screen.getByRole('button', { name: 'Día: Mañana' })).toBeVisible();
    await usuaria.click(screen.getByRole('button', { name: 'Apuntar' }));

    expect(buscarBloque('Lo primero')).toHaveTextContent('Regar');
    expect(leerSiguiente()).toBe('Regar, 10:00, con Vera');
    expect(campo).toHaveValue('');
    expect(campo).toHaveFocus();

    await usuaria.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(buscarSiguiente()).toBeNull();
  });

  it('en reposo solo está la línea; lo demás sale al empezar a escribir', async () => {
    const usuaria = pintar([]);
    const campo = screen.getByRole('textbox');
    expect(campo).toHaveAttribute('placeholder', 'Por ejemplo: dentista a las 5');
    expect(screen.queryByRole('button', { name: 'Apuntar' })).toBeNull();

    await usuaria.type(campo, 'r');
    expect(screen.getByRole('textbox', { name: 'Descripción' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Apuntar' })).toBeVisible();

    await usuaria.clear(campo);
    expect(screen.queryByRole('textbox', { name: 'Descripción' })).toBeNull();
  });

  it('las etiquetas abren su globo, y al elegir el foco vuelve', async () => {
    const usuaria = pintar([]);
    await usuaria.type(screen.getByRole('textbox'), 'regar');
    await usuaria.click(screen.getByRole('button', { name: 'Repetir: Una vez' }));
    const globo = within(screen.getByRole('dialog', { name: 'Repetir' }));
    await usuaria.click(globo.getByRole('button', { name: 'Cada semana' }));
    const etiqueta = screen.getByRole('button', { name: 'Repetir: Cada semana' });
    await waitFor(() => expect(etiqueta).toHaveFocus());
  });

  it('el aviso de la última se va al escribir otra', async () => {
    const usuaria = pintar([]);
    await usuaria.type(screen.getByRole('textbox'), 'regar{Enter}');
    expect(screen.getByText('Apuntado con Vera. Hoy.')).toBeVisible();

    await usuaria.type(screen.getByRole('textbox'), 'p');
    expect(screen.queryByText(/^Apuntado/)).toBeNull();
  });

  it('en el panel de un agente, lo que no está claro es suyo', async () => {
    const usuaria = pintar([], 'creativos');
    await usuaria.type(screen.getByRole('textbox'), 'pensar en lo de Ana');
    expect(screen.getByRole('button', { name: 'Con: Nora' })).toBeVisible();

    const campo = screen.getByRole('textbox', { name: /^Apunta algo/ });
    await usuaria.clear(campo);
    await usuaria.type(campo, 'dentista');
    expect(screen.getByRole('button', { name: 'Con: Emma' })).toBeVisible();
  });
});

describe('próximas y algún día', () => {
  it('lo de algún día también se abre y se marca', async () => {
    const usuaria = pintar([crear('Armario', { dia: undefined })]);
    await usuaria.click(screen.getByRole('button', { name: 'Algún día' }));
    await usuaria.click(screen.getByRole('checkbox', { name: 'Armario, con Vera' }));
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.getByText(`«${FRASES_DE_LOS_AGENTES.coordinacion.algunDia}»`)).toBeVisible();
  });

  it('van de diez en diez, agrupadas por día, y se vuelve al día', async () => {
    const lejanas = Array.from({ length: 11 }, (_, i) =>
      crear(`Tarea ${i}`, { dia: '2027-01-04' }),
    );
    const usuaria = pintar(lejanas);
    await usuaria.click(screen.getByRole('button', { name: 'Próximas' }));
    expect(leerFilas(buscarBloque('Lunes 4 de enero'))).toHaveLength(10);

    await usuaria.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(leerFilas(buscarBloque('Lunes 4 de enero'))).toEqual(['Tarea 10, con Vera']);

    await usuaria.click(screen.getByRole('checkbox'));
    expect(leerFilas(buscarBloque('Lunes 4 de enero'))).toHaveLength(10);

    await usuaria.click(screen.getByRole('button', { name: 'Volver' }));
    expect(screen.getByRole('list', { name: 'La semana' })).toBeVisible();
  });

  it.each([
    ['Próximas', 'proximas'],
    ['Algún día', 'algunDia'],
  ] as const)('%s, vacía, anima a apuntar con la voz de su agente', async (vista, hueco) => {
    const usuaria = pintar([crear('Regar')], 'creativos');
    await usuaria.click(screen.getByRole('button', { name: vista }));
    expect(screen.getByText(`«${FRASES_DE_LOS_AGENTES.creativos[hueco]}»`)).toBeVisible();

    await usuaria.click(screen.getByRole('button', { name: 'Apuntar algo' }));
    await waitFor(() => expect(alApuntar).toHaveBeenCalled());
  });
});

describe('el panel de un departamento', () => {
  it('enseña solo lo suyo, con detalle, sin semana y sin caras en las filas', () => {
    pintar(
      [
        crear('Dentista', { hora: '17:00', departamento: 'salud' }),
        crear('Andar', { departamento: 'salud' }),
        crear('Regar'),
      ],
      'salud',
    );

    expect(leerSiguiente()).toBe('Dentista, 17:00, con Emma');
    expect(leerFilas(buscarBloque('Después'))).toEqual(['Andar, con Emma']);
    expect(buscarRetratos(buscarBloque('Después'))).toEqual([]);
    expect(screen.queryByRole('list', { name: 'La semana' })).toBeNull();
  });

  it('el de Vera sí tiene la semana', () => {
    pintar([], 'hogar');

    expect(screen.getByRole('list', { name: 'La semana' })).toBeVisible();
  });
});
