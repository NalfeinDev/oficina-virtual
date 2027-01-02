import { leerDia } from '@oficina/contratos/comun/dias';
import { guardar } from '../pruebas/guardadas-de-prueba';
import { crear } from '../pruebas/tareas-de-prueba';
import { oficinaSimulada } from '../pruebas/tareas-simuladas';
import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';
import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { FALLOS } from '../compartido/errores/fallos';
import { simularSesion } from '../pruebas/api-simulada';
import { leerDireccionDeVuelta } from '../acceso/entrar/direccion-de-vuelta';
import { pintarRutas } from '../pruebas/pintar-rutas';
import { prepararLienzo } from '../pruebas/preparar-lienzo';
import { rutas } from './rutas';

prepararLienzo();
beforeAll(() => import('./PaginaOficina'));
beforeEach(() => {
  vi.stubGlobal('innerWidth', 1920);
  simularSesion();
});

async function abrir(direccion: string) {
  const { enrutador } = pintarRutas(direccion);
  await screen.findByRole('heading', { level: 1 });
  return enrutador;
}

const buscarElegido = () => screen.queryByRole('link', { current: 'page' })?.textContent;

it('en la raíz avisa de que está abriendo y enseña la oficina', async () => {
  pintarRutas('/');

  expect(screen.getByText('Abriendo la oficina…')).toBeVisible();
  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(NOMBRE_APLICACION);
  expect(screen.getByRole('figure', { name: /nueve zonas/ })).toBeInTheDocument();
});

describe('dirección de cada departamento', () => {
  it('al abrirla directamente, ese es el elegido', async () => {
    await abrir('/estudios');

    expect(buscarElegido()).toBe('UOC y entregas');
  });

  it('elegir la cambia, atrás la deshace y la oficina no se desmonta', async () => {
    const usuaria = userEvent.setup();
    const enrutador = await abrir('/');
    const figura = screen.getByRole('figure', { name: /nueve zonas/ });

    await usuaria.click(screen.getByRole('link', { name: 'Gastos y ahorro' }));
    expect(enrutador.state.location.pathname).toBe('/gastos');
    await act(() => enrutador.navigate(-1));
    expect(buscarElegido()).toBeUndefined();
    await act(() => enrutador.navigate(1));
    expect(buscarElegido()).toBe('Gastos y ahorro');

    expect(screen.getByRole('figure', { name: /nueve zonas/ })).toBe(figura);
  });

  it('Esc en la ficha de una tarea vuelve a su lista, sin salir del departamento', async () => {
    const usuaria = userEvent.setup();
    const hoy = leerDia(new Date());
    oficinaSimulada.guardadas = guardar(crear('Repasar los apuntes', { dia: hoy }));
    const enrutador = await abrir('/coordinacion');
    await usuaria.click(await screen.findByRole('button', { name: 'Repasar los apuntes' }));
    expect(enrutador.state.location.search).toMatch(/^\?tarea=/);

    await usuaria.keyboard('{Escape}');
    await waitFor(() => expect(enrutador.state.location.search).toBe(''));
    expect(enrutador.state.location.pathname).toBe('/coordinacion');
  });

  it.each([
    ['Esc', () => userEvent.keyboard('{Escape}')],
    [
      'el botón',
      () => userEvent.click(screen.getByRole('button', { name: 'Ver toda la oficina' })),
    ],
    [
      'cerrar el panel',
      () => userEvent.click(screen.getByRole('button', { name: 'Cerrar el panel' })),
    ],
  ])('%s quita la selección', async (_, quitar) => {
    const enrutador = await abrir('/gastos');
    await quitar();

    expect(enrutador.state.location.pathname).toBe('/');
    expect(buscarElegido()).toBeUndefined();
  });
});

describe('direcciones que no existen', () => {
  it.each(['/marketing', '/Salud', '/salud/otra/cosa'])(
    '%s lo dice sin cambiar la dirección, y su botón lleva a la oficina',
    async (direccion) => {
      const enrutador = await abrir(direccion);
      expect(screen.getByText(FALLOS.paginaQueNoExiste.explicacion)).toBeVisible();
      expect(enrutador.state.location.pathname).toBe(direccion);

      await userEvent.click(screen.getByRole('button', { name: 'Volver a la oficina' }));

      expect(enrutador.state.location.pathname).toBe('/');
      expect(await screen.findByRole('figure', { name: /nueve zonas/ })).toBeInTheDocument();
    },
  );
});

it('tras una sesión cerrada se puede volver a cualquier página de Configuración', () => {
  const configuracion = rutas
    .flatMap(({ children }) => children ?? [])
    .flatMap(({ children }) => children ?? [])
    .find(({ path }) => path === '/configuracion');
  const direcciones = (configuracion?.children ?? []).map(({ path }) =>
    ['/configuracion', path?.replace(':id', crypto.randomUUID())].filter(Boolean).join('/'),
  );

  expect(direcciones).toContain('/configuracion/movil');
  for (const volver of direcciones) {
    expect(leerDireccionDeVuelta(new URLSearchParams({ volver }))).toBe(volver);
  }
});
