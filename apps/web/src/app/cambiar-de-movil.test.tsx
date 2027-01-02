import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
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
import { servidorSimulado } from '../pruebas/servidor-simulado';

const CLAVE = 'ABCDEFGHJKLMNPQRSTUVWXYZ234567AB';
const CODIGOS = Array.from({ length: 10 }, (_, numero) => `AAAA-BBBB-CCC${numero}`);
const VACIA = {
  elementos: [],
  pagina: 1,
  elementosPorPagina: 10,
  totalElementos: 0,
  totalPaginas: 0,
};
const DA_LA_CLAVE = responderCon({
  secreto: CLAVE,
  direccion: `otpauth://totp/localhost:vera?secret=${CLAVE}`,
});
const DA_LOS_CODIGOS = responderCon({ codigos: CODIGOS });
const PIDE_IDENTIFICARSE = fallarCon('HAY_QUE_IDENTIFICARSE');

beforeEach(() => {
  simularSesion();
  servidorSimulado.use(http.get('*/api/acceso/accesos', responderCon(VACIA)));
});

afterEach(() => vi.restoreAllMocks());

const pulsar = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }));
const titulo = (name: string) => screen.findByRole('heading', { level: 1, name });
const campoDelCodigo = () => screen.findByLabelText('Código de 6 cifras');
const dialogo = () => screen.findByRole('alertdialog', { name: 'Confirma que eres tú' });
const quedan = (quedanCodigosDeRecuperacion: number) =>
  simularSesion(responderCon({ ...SESION, quedanCodigosDeRecuperacion }));

async function identificarse() {
  const enElDialogo = within(await dialogo());
  await userEvent.type(enElDialogo.getByLabelText('Tu contraseña de ahora'), 'cinco patos');
  await userEvent.type(enElDialogo.getByLabelText('Código de 6 cifras'), '123456');
}

async function llegarAlCodigo() {
  const pintado = pintarRutas('/configuracion/movil');
  await pulsar('Empezar');
  await titulo('Añade el código al móvil nuevo');
  return pintado;
}

describe('cambiar de móvil', () => {
  it('avisa antes, comprueba el nuevo, enseña los diez códigos y vuelve', async () => {
    simularEnvio('/segundo-factor', DA_LA_CLAVE);
    const enviados = simularEnvio('/segundo-factor/confirmar', DA_LOS_CODIGOS);
    const { enrutador } = pintarRutas('/configuracion');
    await pulsar(/^Código del móvil/);
    expect(await titulo('Cambia de móvil')).toHaveFocus();
    expect(screen.getByText(/sigue valiendo el móvil de ahora/)).toBeVisible();
    expect(screen.getByText('los de antes dejarán de valer')).toBeVisible();

    await pulsar('Empezar');
    expect(await screen.findByRole('img', { name: /Código QR/ })).toBeVisible();
    await userEvent.type(await campoDelCodigo(), '654321');

    await waitFor(async () => expect(await titulo('Guarda tus códigos nuevos')).toHaveFocus());
    expect(enviados).toEqual([{ codigo: '654321' }]);
    expect(screen.getAllByRole('listitem').map(({ textContent }) => textContent)).toEqual(CODIGOS);
    await pulsar('Volver a Configuración');
    expect(await titulo('Guarda tus códigos nuevos')).toBeVisible();
    expect(screen.getByText('Guárdalos y marca la casilla para seguir.')).toBeVisible();
    await userEvent.click(screen.getByRole('checkbox'));
    await pulsar('Volver a Configuración');

    const hecho = await screen.findByText(/^Móvil cambiado\. Borra la oficina del antiguo/);
    await waitFor(() => expect(hecho).toHaveFocus());
    expect(enrutador.state.location.pathname).toBe('/configuracion');
  });

  it('si pasan los 5 minutos al confirmar, pregunta otra vez y termina', async () => {
    simularEnvio('/segundo-factor', DA_LA_CLAVE);
    simularEnvio('/identificar-de-nuevo', responderVacio);
    simularEnvio('/segundo-factor/confirmar', PIDE_IDENTIFICARSE, DA_LOS_CODIGOS);
    await llegarAlCodigo();

    await userEvent.type(await campoDelCodigo(), '654321');
    await identificarse();

    expect(await titulo('Guarda tus códigos nuevos')).toBeVisible();
  });

  it('si entonces cancela, conserva la clave y puede volver a comprobar', async () => {
    simularEnvio('/segundo-factor', DA_LA_CLAVE);
    simularEnvio('/segundo-factor/confirmar', PIDE_IDENTIFICARSE, DA_LOS_CODIGOS);
    await llegarAlCodigo();
    await userEvent.type(await campoDelCodigo(), '654321');
    await userEvent.click(within(await dialogo()).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());

    await pulsar('Comprobar el código');

    expect(await titulo('Guarda tus códigos nuevos')).toBeVisible();
  });

  it('un código malo no obliga a escanear de nuevo', async () => {
    simularEnvio('/segundo-factor', DA_LA_CLAVE);
    simularEnvio('/segundo-factor/confirmar', fallarCon('CODIGO_NO_VALIDO'));
    await llegarAlCodigo();

    await userEvent.type(await campoDelCodigo(), '654321');

    expect(await screen.findByRole('alert')).toHaveTextContent('Mensaje de CODIGO_NO_VALIDO.');
    expect(await campoDelCodigo()).toHaveValue('');
    expect(screen.getByRole('img', { name: /Código QR/ })).toBeVisible();
  });

  it('a los 10 minutos lo explica y empieza con otra clave y el campo vacío', async () => {
    const empezados = simularEnvio('/segundo-factor', DA_LA_CLAVE);
    simularEnvio('/segundo-factor/confirmar', fallarCon('CAMBIO_CADUCADO'));
    await llegarAlCodigo();
    await userEvent.type(await campoDelCodigo(), '654321');
    expect(await screen.findByRole('alert')).toHaveTextContent('Mensaje de CAMBIO_CADUCADO.');

    await pulsar('Empezar');

    expect(await campoDelCodigo()).toHaveValue('');
    expect(empezados).toHaveLength(2);
  });

  it('sin conexión al empezar lo dice, y un fallo nuestro se puede repetir', async () => {
    simularEnvio('/segundo-factor', sinConexion, fallarCon('ERROR_INTERNO'), DA_LA_CLAVE);
    pintarRutas('/configuracion/movil');
    await pulsar('Empezar');
    expect(await screen.findByRole('alert')).toHaveTextContent(/^No hay conexión/);
    await pulsar('Empezar');
    await pulsar('Reintentar');
    await pulsar('Empezar');

    expect(await campoDelCodigo()).toBeVisible();
  });

  it('en el móvil va en dos pantallas, y al caducar empieza por la clave nueva', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Android');
    simularEnvio('/segundo-factor', DA_LA_CLAVE);
    simularEnvio('/segundo-factor/confirmar', fallarCon('CAMBIO_CADUCADO'), DA_LOS_CODIGOS);
    const { enrutador } = await llegarAlCodigo();
    await pulsar('Ya la he añadido');
    await userEvent.type(await campoDelCodigo(), '654321');
    await pulsar('Empezar');

    expect(await titulo('Añade el código al móvil nuevo')).toBeVisible();
    await pulsar('Ya la he añadido');
    expect(await campoDelCodigo()).toHaveValue('');
    await userEvent.type(await campoDelCodigo(), '654321');

    expect(await titulo('Guarda tus códigos nuevos')).toBeVisible();
    await waitFor(() => expect(enrutador.state.location.state).toBe('codigos-ya-ensenados'));
  });

  it('cancelar vuelve a Configuración sin cambiar nada', async () => {
    simularEnvio('/segundo-factor', DA_LA_CLAVE);
    const { enrutador } = await llegarAlCodigo();

    await pulsar('Cancelar');

    await waitFor(() => expect(enrutador.state.location.pathname).toBe('/configuracion'));
    expect(screen.queryByText(/^Móvil cambiado/)).toBeNull();
  });

  it('si se recarga con los códigos a la vista, explica que puede crear otros', async () => {
    const { enrutador } = pintarRutas({
      pathname: '/configuracion/movil',
      state: 'codigos-ya-ensenados',
    });

    expect(await titulo('Crea códigos nuevos')).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent('solo se enseñan una vez');
    expect(enrutador.state.location.pathname).toBe('/configuracion/codigos');
  });
});

describe('códigos de recuperación', () => {
  it.each([
    [10, 'Te quedan 10 de 10'],
    [4, 'Te quedan 4 de 10'],
    [3, 'Te quedan solo 3 de 10'],
    [1, 'Te queda solo 1 de 10'],
    [0, 'Te quedan solo 0 de 10'],
  ])('con %i lo cuenta en su fila', async (cuantos, detalle) => {
    quedan(cuantos);
    pintarRutas('/configuracion');

    const fila = await screen.findByRole('button', { name: /^Códigos de recuperación/ });
    await waitFor(() => expect(fila).toHaveTextContent(`Códigos de recuperación${detalle}Crear`));
  });

  it('sin ninguno, explica al crearlos lo que puede pasar', async () => {
    quedan(0);
    pintarRutas('/configuracion/codigos');

    expect(await screen.findByText(/si pierdes el móvil, no podrás entrar/)).toBeVisible();
  });

  it('avisa antes, los enseña una vez y cuenta que los de antes no valen', async () => {
    const pedidos = simularEnvio('/codigos-recuperacion', DA_LOS_CODIGOS);
    pintarRutas('/configuracion');
    await pulsar(/^Códigos de recuperación/);
    expect(await titulo('Crea códigos nuevos')).toBeVisible();
    expect(screen.getByText('los de antes dejarán de valer')).toBeVisible();
    expect(pedidos).toEqual([]);

    await pulsar('Crear los códigos');

    expect(await screen.findAllByRole('listitem')).toHaveLength(10);
    await userEvent.click(screen.getByRole('checkbox'));
    await pulsar('Volver a Configuración');
    expect(await screen.findByText(/^Ya tienes códigos nuevos/)).toBeVisible();
    expect(screen.queryByText(CODIGOS[0] ?? '')).toBeNull();
  });

  it('si se corta la conexión, dice que los de antes pueden no valer', async () => {
    simularEnvio('/codigos-recuperacion', sinConexion, DA_LOS_CODIGOS);
    pintarRutas('/configuracion/codigos');

    await pulsar('Crear los códigos');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'puede que los de antes ya no valgan',
    );
    await pulsar('Crear los códigos');
    expect(await screen.findAllByRole('listitem')).toHaveLength(10);
  });

  it('un fallo nuestro se puede repetir', async () => {
    simularEnvio('/codigos-recuperacion', fallarCon('ERROR_INTERNO'));
    pintarRutas('/configuracion/codigos');
    await pulsar('Crear los códigos');

    await pulsar('Reintentar');

    expect(await titulo('Crea códigos nuevos')).toBeVisible();
  });
});
