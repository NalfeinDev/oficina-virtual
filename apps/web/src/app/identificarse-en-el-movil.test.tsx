import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  fallarCon,
  responderCon,
  responderVacio,
  SESION,
  simularEnvio,
  simularSesion,
  sinConexion,
} from '../pruebas/api-simulada';
import { pintarRutas } from '../pruebas/pintar-rutas';
import { simularVentanaEstrecha } from '../pruebas/ventana-estrecha';
import { servidorSimulado } from '../pruebas/servidor-simulado';
import { http } from 'msw';

const ACTUAL = 'cinco patos en patinete';
const NUEVA = 'siete barcos de papel';
const CODIGO = '123456';
const RUTA = '/identificar-de-nuevo';

beforeEach(() => {
  simularVentanaEstrecha();
  simularSesion();
  servidorSimulado.use(
    http.put('*/api/acceso/contrasena', fallarCon('HAY_QUE_IDENTIFICARSE'), { once: true }),
    http.put('*/api/acceso/contrasena', responderVacio),
    http.get('*/api/acceso/sesiones', responderCon(null)),
    http.get('*/api/acceso/dispositivos', responderCon(null)),
  );
});
afterEach(() => vi.unstubAllGlobals());

const buscarPantalla = () => screen.queryByRole('dialog', { name: 'Confirma que eres tú' });
const pantalla = async () =>
  within(await screen.findByRole('dialog', { name: 'Confirma que eres tú' }));
const campoActual = async () => (await pantalla()).findByLabelText('Tu contraseña de ahora');
const campoDelCodigo = async () => (await pantalla()).findByLabelText('Código de 6 cifras');
const pulsar = async (name: string) =>
  userEvent.click((await pantalla()).getByRole('button', { name }));

async function abrirla() {
  const pintado = pintarRutas('/', '/configuracion/contrasena');
  await userEvent.type(await screen.findByLabelText(/^Contraseña nueva/), NUEVA);
  await userEvent.click(screen.getByRole('button', { name: 'Cambiar la contraseña' }));
  await pantalla();
  return pintado;
}

async function pasarAlCodigo() {
  await userEvent.type(await campoActual(), ACTUAL);
  await pulsar('Seguir');
  await waitFor(async () => expect(await campoDelCodigo()).toHaveFocus());
}

describe('en dos pasos', () => {
  it('primero la contraseña, sin decir si es correcta, y el código se envía solo', async () => {
    const enviados = simularEnvio(RUTA);
    await abrirla();
    expect((await pantalla()).getByText('Es un cambio importante: confírmalo.')).toBeVisible();

    await pasarAlCodigo();
    expect(enviados).toEqual([]);
    expect((await pantalla()).queryByRole('button', { name: 'Confirmar' })).toBeNull();
    await userEvent.type(await campoDelCodigo(), CODIGO);

    expect(await screen.findByText(/^Contraseña cambiada/)).toBeVisible();
    expect(enviados).toEqual([{ contrasena: ACTUAL, codigo: CODIGO }]);
    expect(buscarPantalla()).toBeNull();
  });

  it('sin contraseña no se pasa al código', async () => {
    await abrirla();

    await pulsar('Seguir');

    await waitFor(async () =>
      expect(await campoActual()).toHaveAccessibleDescription('Escribe tu contraseña.'),
    );
    expect(await campoActual()).toHaveFocus();
  });

  it('si algo no coincide no dice qué, y vuelve a la contraseña con lo escrito', async () => {
    simularEnvio(RUTA, fallarCon('IDENTIFICACION_NO_VALIDA'));
    await abrirla();
    await pasarAlCodigo();

    await userEvent.type(await campoDelCodigo(), CODIGO);

    await waitFor(async () => expect(await campoActual()).toHaveFocus());
    expect(await campoActual()).toHaveValue(ACTUAL);
    expect((await pantalla()).getByRole('alert')).toHaveTextContent(
      'Mensaje de IDENTIFICACION_NO_VALIDA.',
    );
    await pulsar('Seguir');
    expect(await campoDelCodigo()).toHaveValue('');
    expect((await pantalla()).queryByRole('alert')).toBeNull();
  });

  it('sin el móvil vale uno de recuperación', async () => {
    const enviados = simularEnvio(RUTA);
    await abrirla();
    await pasarAlCodigo();

    await pulsar('No tengo el móvil');
    await userEvent.type(
      (await pantalla()).getByLabelText('Código de recuperación'),
      'abcd-1234-wxyz',
    );
    await pulsar('Confirmar');

    expect(await screen.findByText(/^Contraseña cambiada/)).toBeVisible();
    expect(enviados).toEqual([{ contrasena: ACTUAL, codigo: 'ABCD1234WXYZ' }]);
  });

  it('sin conexión lo dice, conserva el código y deja repetir', async () => {
    simularEnvio(RUTA, sinConexion, responderVacio);
    await abrirla();
    await pasarAlCodigo();

    await userEvent.type(await campoDelCodigo(), CODIGO);

    expect(await (await pantalla()).findByRole('alert')).toHaveTextContent(/^No hay conexión/);
    expect(await campoDelCodigo()).toHaveValue(CODIGO);
    await pulsar('Confirmar');
    expect(await screen.findByText(/^Contraseña cambiada/)).toBeVisible();
  });

  it('tras varios fallos dice cuánto falta', async () => {
    simularEnvio(RUTA, fallarCon('DEMASIADOS_INTENTOS', { esperaEnSegundos: 30 }));
    await abrirla();
    await pasarAlCodigo();

    await userEvent.type(await campoDelCodigo(), CODIGO);

    expect(await screen.findByRole('timer')).toHaveTextContent('Faltan 30 segundos');
    expect((await pantalla()).queryByRole('button', { name: 'Confirmar' })).toBeNull();
  });
});

describe('volver', () => {
  const MANERAS: [string, (atras: () => Promise<void>) => Promise<void> | void][] = [
    ['la flecha', () => pulsar('Volver')],
    ['el botón atrás', (atras) => act(atras)],
    ['Esc', () => userEvent.keyboard('{Escape}')],
    [
      'el gesto de atrás sobre la pantalla',
      () => {
        act(() => void buscarPantalla()?.dispatchEvent(new Event('cancel', { cancelable: true })));
      },
    ],
  ];

  it.each(MANERAS)('con %s cancela y conserva lo que se estaba haciendo', async (_, volver) => {
    const { enrutador } = await abrirla();
    await pasarAlCodigo();

    await volver(() => enrutador.navigate(-1));

    await waitFor(() => expect(buscarPantalla()).toBeNull());
    expect(screen.getByLabelText(/^Contraseña nueva/)).toHaveValue(NUEVA);
    expect(enrutador.state.location.pathname).toBe('/configuracion/contrasena');
    expect(await screen.findByRole('button', { name: 'Cambiar la contraseña' })).toBeEnabled();
  });

  it('pulsarla dos veces no sale también de la pantalla de detrás', async () => {
    const { enrutador } = await abrirla();

    await userEvent.dblClick((await pantalla()).getByRole('button', { name: 'Volver' }));

    await waitFor(() => expect(buscarPantalla()).toBeNull());
    expect(enrutador.state.location.pathname).toBe('/configuracion/contrasena');
  });

  it('se puede abrir otra vez, y empieza vacía', async () => {
    servidorSimulado.use(http.put('*/api/acceso/contrasena', fallarCon('HAY_QUE_IDENTIFICARSE')));
    await abrirla();
    await pasarAlCodigo();
    await pulsar('Volver');
    await waitFor(() => expect(buscarPantalla()).toBeNull());

    await userEvent.click(await screen.findByRole('button', { name: 'Cambiar la contraseña' }));

    expect(await campoActual()).toHaveValue('');
  });
});

it('avisa a quien guarda las contraseñas de qué cuenta es', async () => {
  await abrirla();

  expect(buscarPantalla()?.querySelector('[autocomplete=username]')).toHaveValue(SESION.correo);
});
