import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buscarRetratos } from '../../pruebas/buscar-retratos';
import { ConConsultas } from '../../pruebas/con-consultas';
import { simularPreferenciaDeMovimiento } from '../../pruebas/movimiento-de-prueba';
import { crearTarea } from './datos/cambios';
import { crearTareasInventadas } from './datos/inventadas';
import { PanelDeTareas } from './PanelDeTareas';
import type { Tarea, TareaNueva } from './tarea';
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
    repeticion: undefined,
    ...datos,
  }),
  hechaEl,
});

function pintar(tareas: Tarea[], departamento: Departamento = 'coordinacion') {
  vi.mocked(crearTareasInventadas).mockReturnValue(tareas);
  render(
    <ConConsultas>
      <PanelDeTareas departamento={departamento} alApuntar={alApuntar} />
    </ConConsultas>,
  );
  return userEvent.setup();
}

const buscarGrupo = (name: string) => screen.getByRole('region', { name });
const leerFilas = (grupo: HTMLElement) =>
  within(grupo)
    .queryAllByRole('checkbox')
    .map((fila) => fila.getAttribute('aria-label'));
async function irA(usuaria: ReturnType<typeof userEvent.setup>, pestana: string) {
  await usuaria.click(screen.getByRole('tab', { name: pestana }));
  await waitFor(() => expect(screen.getByRole('tabpanel')).toHaveAccessibleName(pestana));
}
const DE_HOY = 'Sábado 2 de enero';

describe('la portada', () => {
  it('enseña lo de hoy por hora, con la cara de cada agente', () => {
    pintar([
      crear('Paseo', { hora: '19:30', departamento: 'mascota', repeticion: 'semana' }),
      crear('Repasar', { hora: '12:30', departamento: 'estudios' }),
      crear('Otro día', { dia: '2027-01-05' }),
    ]);

    expect(leerFilas(buscarGrupo(DE_HOY))).toEqual([
      'Repasar, 12:30, con Ada',
      'Paseo, 19:30 · Cada semana, con Milo',
    ]);
    expect(buscarRetratos(buscarGrupo(DE_HOY))).toEqual(['ada', 'milo']);
  });

  it('de Salud y Gastos no cuenta el detalle', () => {
    pintar([
      crear('Dentista', { hora: '17:00', departamento: 'salud' }),
      crear('Recibo del agua', { departamento: 'gastos', repeticion: 'mes' }),
    ]);

    expect(leerFilas(buscarGrupo(DE_HOY))).toEqual([
      'Cita, 17:00, con Emma',
      'Algo con Leo, con Leo',
    ]);
    expect(screen.queryByText(/Dentista|Recibo/)).toBeNull();
  });

  it('al marcarla baja a Hecho hoy con su cuenta, y se puede deshacer', async () => {
    const usuaria = pintar([crear('Regar'), crear('Barrer'), crear('Fregar', {}, HOY)]);
    expect(buscarGrupo('Hecho hoy')).toHaveTextContent('1 de 3');

    await usuaria.click(screen.getByRole('checkbox', { name: /Regar/ }));

    expect(leerFilas(buscarGrupo(DE_HOY))).toEqual(['Barrer, con Vera']);
    expect(leerFilas(buscarGrupo('Hecho hoy'))).toEqual(['Regar, con Vera', 'Fregar, con Vera']);
    expect(screen.getByRole('status')).toHaveTextContent('Hecho hoy: 2 de 3');

    await usuaria.click(screen.getByRole('checkbox', { name: /Regar/ }));
    expect(leerFilas(buscarGrupo(DE_HOY))).toEqual(['Regar, con Vera', 'Barrer, con Vera']);
  });

  it('al cambiar de sitio la fila, el foco no se pierde', async () => {
    const usuaria = pintar([crear('Regar')]);
    screen.getByRole('checkbox').focus();

    await usuaria.keyboard(' ');

    expect(document.body).not.toHaveFocus();
    await usuaria.tab();
    expect(screen.getByRole('tab', { name: 'Hoy' })).toHaveFocus();
  });
});

const buscarGesto = () => document.querySelector('[data-celebra]');

describe('el gesto del agente al completar', () => {
  it('da un saltito en su fila y, al acabar, la tarea baja', async () => {
    simularPreferenciaDeMovimiento(false);
    const usuaria = pintar([crear('Regar')]);

    await usuaria.click(screen.getByRole('checkbox'));
    const gesto = buscarGesto();
    expect(gesto).not.toBeNull();
    expect(screen.getByRole('checkbox')).toBeChecked();
    expect(screen.queryByRole('region', { name: 'Hecho hoy' })).toBeNull();

    if (gesto) fireEvent(gesto, new Event('webkitAnimationEnd', { bubbles: true }));
    expect(leerFilas(buscarGrupo('Hecho hoy'))).toEqual(['Regar, con Vera']);
    expect(buscarGesto()).toBeNull();
  });

  it('se puede deshacer a mitad del gesto', async () => {
    simularPreferenciaDeMovimiento(false);
    const usuaria = pintar([crear('Regar')]);

    await usuaria.dblClick(screen.getByRole('checkbox'));

    expect(screen.getByRole('checkbox')).not.toBeChecked();
    expect(buscarGesto()).toBeNull();
  });

  it('con movimiento reducido no hay gesto', async () => {
    const usuaria = pintar([crear('Regar')]);

    await usuaria.click(screen.getByRole('checkbox'));

    expect(buscarGesto()).toBeNull();
    expect(buscarGrupo('Hecho hoy')).toBeVisible();
  });
});

describe('lo que se pasa de fecha', () => {
  it('sale en Hoy, dice para cuándo era y se trae a hoy', async () => {
    const usuaria = pintar([crear('Caldera', { dia: JUEVES, hora: '09:00' })]);
    expect(screen.getByText('Lo dejaste para el jueves')).toBeVisible();

    await usuaria.click(screen.getByRole('button', { name: 'Hoy' }));

    expect(leerFilas(buscarGrupo(DE_HOY))).toEqual(['Caldera, con Vera']);
    expect(screen.queryByText(/Lo dejaste/)).toBeNull();
  });

  it.each([
    ['Mañana', 'Próximas', 'Mañana'],
    ['La semana que viene', 'Próximas', 'Lunes 4 de enero'],
    ['Algún día', 'Algún día', undefined],
  ])('más adelante, %s, la lleva a %s', async (opcion, pestana, grupo) => {
    const usuaria = pintar([crear('Caldera', { dia: JUEVES })]);
    await usuaria.click(screen.getByRole('button', { name: 'Más adelante', expanded: false }));
    await usuaria.click(screen.getByRole('button', { name: opcion }));
    await irA(usuaria, pestana);

    expect(leerFilas(grupo ? buscarGrupo(grupo) : screen.getByRole('tabpanel'))).toEqual([
      'Caldera, con Vera',
    ]);
  });
});

describe('la semana', () => {
  it('tiene siete días, dice de quién es cada cosa y marca hoy', () => {
    pintar([crear('Regar'), crear('Dentista', { departamento: 'salud' }), crear('Barrer')]);
    const dias = within(buscarGrupo('La semana')).getAllByRole('button');

    expect(dias).toHaveLength(7);
    expect(dias[0]).toHaveAccessibleName('Lunes 28 de diciembre: nada');
    expect(screen.getByRole('button', { current: 'date' })).toHaveAccessibleName(
      `${DE_HOY}: Agenda y hogar, Salud y bienestar`,
    );
  });

  it('al tocar un día pasado se ve lo que se hizo, y al repetir se cierra', async () => {
    const usuaria = pintar([crear('Boceto', { dia: JUEVES }, JUEVES)]);
    const jueves = screen.getByRole('button', { name: /^Jueves 31/ });

    await usuaria.click(jueves);
    expect(leerFilas(buscarGrupo('Jueves 31 de diciembre'))).toEqual(['Boceto, con Vera']);

    await usuaria.click(jueves);
    expect(screen.queryByRole('region', { name: 'Jueves 31 de diciembre' })).toBeNull();
  });

  it('un día vacío lo cuenta según haya pasado o no', async () => {
    const usuaria = pintar([]);
    await usuaria.click(screen.getByRole('button', { name: /^Lunes 28/ }));
    expect(screen.getByText('Ese día no dejaste nada apuntado.')).toBeVisible();

    await usuaria.click(screen.getByRole('button', { name: /^Domingo 3/ }));
    expect(screen.getByText(`«${FRASES_DE_LOS_AGENTES.coordinacion.diaLibre}»`)).toBeVisible();
  });
});

describe('próximas y algún día', () => {
  it('van de diez en diez, agrupadas por día', async () => {
    const lejanas = Array.from({ length: 11 }, (_, i) =>
      crear(`Tarea ${i}`, { dia: '2027-01-04' }),
    );
    const usuaria = pintar(lejanas);
    await irA(usuaria, 'Próximas');
    expect(leerFilas(buscarGrupo('Lunes 4 de enero'))).toHaveLength(10);

    await usuaria.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(leerFilas(buscarGrupo('Lunes 4 de enero'))).toEqual(['Tarea 10, con Vera']);

    await usuaria.click(screen.getByRole('checkbox'));
    expect(leerFilas(buscarGrupo('Lunes 4 de enero'))).toHaveLength(10);
  });
});

describe('el panel de un departamento', () => {
  it('enseña solo lo suyo y con todo el detalle', () => {
    pintar([crear('Dentista', { hora: '17:00', departamento: 'salud' }), crear('Regar')], 'salud');

    expect(leerFilas(buscarGrupo(DE_HOY))).toEqual(['Dentista, 17:00, con Emma']);
  });

  it.each([
    ['Hoy', 'hoy'],
    ['Próximas', 'proximas'],
    ['Algún día', 'algunDia'],
  ] as const)('vacío, en %s habla su agente y anima a apuntar', async (pestana, hueco) => {
    const usuaria = pintar([crear('Regar')], 'creativos');
    await irA(usuaria, pestana);
    expect(screen.getByText(`«${FRASES_DE_LOS_AGENTES.creativos[hueco]}»`)).toBeVisible();

    await usuaria.click(screen.getByRole('button', { name: 'Apuntar algo' }));
    expect(alApuntar).toHaveBeenCalled();
  });

  it('con todo hecho lo celebra', () => {
    pintar([crear('Regar', {}, HOY)], 'hogar');

    expect(screen.getByText(`«${FRASES_DE_LOS_AGENTES.hogar.todoHecho}»`)).toBeVisible();
  });
});
