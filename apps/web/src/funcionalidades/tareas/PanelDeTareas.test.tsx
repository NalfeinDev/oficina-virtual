import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { act, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buscarRetratos } from '../../pruebas/buscar-retratos';
import { simularPreferenciaDeMovimiento } from '../../pruebas/movimiento-de-prueba';
import {
  buscarCajita,
  crear,
  enLaCajita,
  HOY,
  MEDIODIA,
  pintarTareas,
} from '../../pruebas/tareas-de-prueba';
import type { Tarea } from './tarea';
import { MS_DEL_GESTO } from './useMarcarTareas';
import { FRASES_DE_LOS_AGENTES } from './vacio/frases';

const JUEVES = '2026-12-31';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: MEDIODIA });
  simularPreferenciaDeMovimiento(true);
});
afterEach(() => {
  vi.useRealTimers();
});

const pintar = (tareas: Tarea[], departamento?: Departamento) =>
  pintarTareas(tareas, departamento && { departamento }).usuaria;

const buscarBloque = (name: string) => screen.getByRole('region', { name });
const buscarSiguiente = () => screen.queryByRole('button', { name: /^Hecha: / });
const leerSiguiente = () => buscarSiguiente()?.getAttribute('aria-label')?.replace('Hecha: ', '');
const buscarLista = () => buscarBloque('Las tareas del día');
const leerFilas = () =>
  within(buscarLista())
    .queryAllByRole('checkbox')
    .map((fila) => fila.getAttribute('aria-label'));
const buscarPestania = (nombre: RegExp) => screen.getByRole('tab', { name: nombre });
const buscarDia = (nombre: RegExp) => screen.getByRole('button', { name: nombre });
const buscarTarjeta = () => within(buscarBloque('Pendiente de otros días'));
const leerCuenta = () => screen.getByText(/^\d+ de \d+/).textContent;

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
    expect(leerFilas()).toEqual(['Paseo, 19:30 · Cada semana, con Milo', 'Ordenar, con Vera']);
    expect(buscarRetratos(buscarLista())).toEqual(['milo', 'vera']);
  });

  it('de Salud y Gastos no cuenta el detalle', () => {
    pintar([
      crear('Dentista', { hora: '17:00', departamento: 'salud' }),
      crear('Recibo del agua', { departamento: 'gastos', repeticion: 'mes' }),
    ]);

    expect(leerSiguiente()).toBe('Cita, 17:00, con Emma');
    expect(leerFilas()).toEqual(['Algo con Leo, con Leo']);
    expect(screen.queryByText(/Dentista|Recibo/)).toBeNull();
  });

  it('al hacerla sube la siguiente, y el foco no se pierde', async () => {
    const usuaria = pintar([crear('Regar'), crear('Barrer')]);
    buscarSiguiente()?.focus();

    await usuaria.keyboard('{Enter}');

    expect(leerSiguiente()).toBe('Barrer, con Vera');
    expect(leerFilas()).toEqual([]);
    expect(screen.getByText('Con esto, listo por hoy.')).toBeVisible();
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
    const filas = within(buscarLista()).getAllByRole('listitem');

    expect(filas[0]).toHaveTextContent(/^17:00a 18:00Clase/);
    expect(filas[1]).toHaveTextContent(/^–sin horaBarrer/);
  });

  it('enseña la primera línea de la descripción, salvo de lo discreto', () => {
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

describe('las pestañas', () => {
  it('lo hecho tiene la suya, con su cuenta, y se deshace quitando el tic', async () => {
    const usuaria = pintar([crear('Regar'), crear('Fregar', { hechaEl: HOY })]);
    expect(leerCuenta()).toBe('1 de 2 hechas');
    expect(leerFilas()).toEqual([]);

    await usuaria.click(buscarPestania(/^Hechas 1/));
    await usuaria.click(screen.getByRole('checkbox', { name: 'Fregar, con Vera', checked: true }));
    expect(screen.getByText('Aquí irá cayendo lo que hagas.')).toBeVisible();

    await usuaria.click(buscarPestania(/^Por hacer 2/));
    expect(leerFilas()).toEqual(['Fregar, con Vera']);
  });

  it('lo último que se hizo va arriba, y la fila también lo celebra', async () => {
    simularPreferenciaDeMovimiento(false);
    const usuaria = pintar([
      crear('Regar'),
      crear('Barrer'),
      crear('Fregar', { hechaEl: HOY }),
      crear('Tender', { hechaEl: HOY, hechaALas: '09:00' }),
    ]);
    await usuaria.click(screen.getByRole('checkbox', { name: /^Barrer/ }));
    expect(screen.getByRole('checkbox', { name: /^Barrer/ }).closest('li')).toHaveClass(
      'animate-irse',
    );
    await usuaria.click(buscarPestania(/^Hechas/));
    expect(leerFilas()).toEqual(['Tender, con Vera', 'Fregar, con Vera']);
  });

  it('se recorren con las flechas', async () => {
    const usuaria = pintar([]);
    await usuaria.click(buscarPestania(/^Por hacer/));
    await usuaria.keyboard('{ArrowLeft}');
    expect(buscarPestania(/^Algún día/)).toHaveFocus();
    await usuaria.keyboard('{ArrowRight}{ArrowRight}x');
    expect(buscarPestania(/^Hechas/)).toHaveFocus();
    expect(buscarPestania(/^Hechas/)).toHaveAttribute('aria-selected', 'true');
  });

  it('lo de algún día también se marca y, vacía, habla su agente', async () => {
    const usuaria = pintar([crear('Armario', { dia: undefined })]);
    await usuaria.click(buscarPestania(/^Algún día 1/));
    await usuaria.click(screen.getByRole('checkbox', { name: 'Armario, con Vera' }));
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.getByText(`«${FRASES_DE_LOS_AGENTES.coordinacion.algunDia}»`)).toBeVisible();
  });
});

const contarGestos = () => document.querySelectorAll('[data-celebra]').length;

describe('el gesto del agente al completar', () => {
  it('da un saltito en su sitio y después sube la siguiente', async () => {
    simularPreferenciaDeMovimiento(false);
    const usuaria = pintar([crear('Regar'), crear('Barrer')]);
    vi.useFakeTimers({ shouldAdvanceTime: true, now: MEDIODIA });

    await usuaria.click(screen.getByRole('button', { name: /^Hecha: Regar/ }));
    expect(contarGestos()).toBeGreaterThan(0);
    expect(buscarSiguiente()).toHaveAttribute('aria-pressed', 'true');
    expect(leerCuenta()).toBe('1 de 2 hechas');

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
    ['2027-01-01', 'Pendiente de ayer: la caldera'],
    [JUEVES, 'Pendiente del jueves: la caldera'],
    ['2026-12-20', 'Pendiente del 20 de diciembre: la caldera'],
  ])('dice de cuándo era (%s)', (dia, frase) => {
    pintar([crear('La caldera', { dia })]);
    expect(buscarTarjeta().getByRole('button', { name: frase })).toBeVisible();
  });

  it('Salud y Gastos, en discreto', () => {
    pintar([crear('Dentista', { dia: JUEVES, departamento: 'salud' })]);
    expect(buscarTarjeta().getByRole('button', { name: /algo con Emma$/ })).toBeVisible();
  });

  it('varias enseñan la más reciente y, al abrir, las demás, que pasan juntas a hoy', async () => {
    const usuaria = pintar([
      crear('Caldera', { dia: JUEVES, hora: '09:00' }),
      crear('Carta', { dia: '2027-01-01' }),
    ]);
    expect(buscarTarjeta().getByRole('button', { name: /^Pendiente de ayer/ })).toBeVisible();

    await usuaria.click(
      screen.getByRole('button', { name: 'Tienes 2 cosas pendientes de otros días' }),
    );
    expect(within(buscarBloque('De otros días')).getByRole('listitem')).toHaveTextContent(
      'Calderadel jueves',
    );
    await usuaria.click(screen.getByRole('button', { name: 'Pasar todas a hoy' }));

    expect(leerSiguiente()).toBe('Caldera, con Vera');
    expect(leerFilas()).toEqual(['Carta, con Vera']);
    expect(enLaCajita().getByText('Dos cosas, a hoy')).toBeVisible();
  });

  it('«Ya la hice» la completa con la fecha en que tocaba, y se deshace', async () => {
    const usuaria = pintar([crear('Caldera', { dia: JUEVES })]);
    await usuaria.click(screen.getByRole('button', { name: 'Ya la hice' }));
    expect(enLaCajita().getByText('Caldera, hecha el jueves')).toBeVisible();

    await usuaria.click(buscarDia(/^Jueves 31/));
    await usuaria.click(buscarPestania(/^Hechas 1/));
    expect(screen.getByRole('checkbox', { name: 'Caldera, con Vera' })).toBeChecked();
    await usuaria.click(enLaCajita().getByRole('button', { name: 'Deshacer' }));
    expect(buscarPestania(/^Por hacer 1/)).toBeVisible();
  });

  it('«Pasar a hoy» la trae, y se deshace', async () => {
    const usuaria = pintar([crear('Caldera', { dia: JUEVES })]);
    await usuaria.click(screen.getByRole('button', { name: 'Pasar a hoy' }));
    expect(leerSiguiente()).toBe('Caldera, con Vera');
    expect(screen.queryByRole('region', { name: 'Pendiente de otros días' })).toBeNull();

    await usuaria.click(enLaCajita().getByRole('button', { name: 'Deshacer' }));
    expect(buscarBloque('Pendiente de otros días')).toBeVisible();
    expect(buscarCajita()).toBeNull();
  });

  it('«Otro día» abre el calendario', async () => {
    const usuaria = pintar([crear('Caldera', { dia: JUEVES })]);
    await usuaria.click(screen.getByRole('button', { name: 'Otro día' }));
    await usuaria.click(screen.getByRole('button', { name: 'Mañana' }));
    expect(enLaCajita().getByText('Caldera, a mañana')).toBeVisible();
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
      crear('Boceto', { dia: JUEVES, hechaEl: JUEVES }),
      crear('La carta', { dia: JUEVES }),
    ]);

    await usuaria.click(buscarDia(/^Jueves 31/));

    expect(buscarDia(/^Jueves 31/)).toHaveAttribute('aria-pressed', 'true');
    expect(leerCuenta()).toBe('1 de 2 hechas');
    expect(leerFilas()).toEqual(['La carta, con Vera']);
    expect(buscarSiguiente()).toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();
    await usuaria.click(buscarPestania(/^Hechas/));
    expect(leerFilas()).toEqual(['Boceto, con Vera']);
    await usuaria.click(screen.getByRole('button', { name: 'Pasar a hoy' }));
    expect(enLaCajita().getByText('La carta, a hoy')).toBeVisible();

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

it('la tecla N lleva a la línea de apuntar, y desde un día pasado, a la de hoy', async () => {
  const usuaria = pintar([]);
  await usuaria.keyboard('n');
  expect(buscarCampo()).toHaveFocus();

  await usuaria.click(buscarDia(/^Lunes 28/));
  expect(screen.queryByRole('textbox')).toBeNull();
  await usuaria.keyboard('n');
  expect(screen.getByRole('textbox', { name: 'Apunta algo para hoy' })).toHaveFocus();
});

it.each(['coordinacion', 'hogar'] as const)('desde %s se abre el mes', (departamento) => {
  pintar([], departamento);

  expect(screen.getByRole('link', { name: 'Ver el mes' })).toHaveAttribute(
    'href',
    `/calendario?desde=${departamento}&dia=${HOY}`,
  );
});

const buscarLoEscondido = () =>
  screen.getByRole('textbox', { name: 'Descripción' }).closest('[inert]');
const buscarCampo = () => screen.getByRole('textbox', { name: /^Apunta algo/ });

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
    const campo = buscarCampo();
    expect(campo).toHaveAttribute('placeholder', 'Apunta algo para hoy');
    expect(buscarLoEscondido()).not.toBeNull();

    await usuaria.type(campo, 'r');
    expect(buscarLoEscondido()).toBeNull();

    await usuaria.clear(campo);
    expect(buscarLoEscondido()).not.toBeNull();
  });

  it('las etiquetas cambian por su selector, y al volver el foco vuelve', async () => {
    const usuaria = pintar([]);
    await usuaria.type(buscarCampo(), 'regar');
    await usuaria.click(screen.getByRole('button', { name: 'Repetir: Una sola vez.' }));
    expect(screen.queryByRole('button', { name: /^Día: / })).toBeNull();
    await usuaria.click(screen.getByRole('button', { name: 'Semana' }));
    await usuaria.click(screen.getByRole('button', { name: 'Volver a las etiquetas' }));
    const etiqueta = screen.getByRole('button', { name: 'Repetir: Todos los sábados' });
    await waitFor(() => expect(etiqueta).toHaveFocus());
  });

  it('el aviso de la última se va al escribir otra', async () => {
    const usuaria = pintar([]);
    await usuaria.type(buscarCampo(), 'regar{Enter}');
    expect(enLaCajita().getByText('Apuntado para hoy, con Vera')).toBeVisible();

    await usuaria.type(buscarCampo(), 'p');
    expect(screen.queryByText(/^Apuntado/)).toBeNull();
  });

  it('en el panel de un agente, lo que no está claro es suyo', async () => {
    const usuaria = pintar([], 'creativos');
    await usuaria.type(buscarCampo(), 'pensar en lo de Ana');
    expect(screen.getByRole('button', { name: 'Con: Nora' })).toBeVisible();

    const campo = buscarCampo();
    await usuaria.clear(campo);
    await usuaria.type(campo, 'dentista');
    expect(screen.getByRole('button', { name: 'Con: Emma' })).toBeVisible();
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
    expect(leerFilas()).toEqual(['Andar, con Emma']);
    expect(buscarRetratos(buscarLista())).toEqual([]);
    expect(screen.queryByRole('list', { name: 'La semana' })).toBeNull();
  });

  it('el de Vera sí tiene la semana', () => {
    pintar([], 'hogar');

    expect(screen.getByRole('list', { name: 'La semana' })).toBeVisible();
  });
});
