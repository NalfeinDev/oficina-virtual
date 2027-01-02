import { type QueryClient, QueryObserver } from '@tanstack/react-query';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { pedirAccesos } from '../configuracion/seguridad/accesos/accesos.api';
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

vi.mock(import('./PaginaOficina'), () => ({ PaginaOficina: () => <h1>La oficina</h1> }));

const FORMULARIO = '/configuracion/contrasena';
const NUEVA = 'siete barcos de papel';
const CONTRASENA = 'cuatro patos en bicicleta';
const VACIA = {
  elementos: [],
  pagina: 1,
  elementosPorPagina: 10,
  totalElementos: 0,
  totalPaginas: 0,
};
const caducar = () => simularSesion(fallarCon('SIN_SESION'));

let canal: BroadcastChannel;
let oidos: unknown[];

beforeEach(() => {
  simularSesion();
  servidorSimulado.use(http.get('*/api/acceso/accesos', responderCon(VACIA)));
  oidos = [];
  canal = new BroadcastChannel('sesion');
  canal.addEventListener('message', ({ data }) => oidos.push(data.suceso));
});

afterEach(() => canal.close());

// oxlint-disable-next-line unicorn/require-post-message-target-origin -- BroadcastChannel no admite destino
const contarDesdeOtraPestana = (suceso: string) => canal.postMessage({ suceso, de: 'otra' });
const campoNuevo = () => screen.findByLabelText(/^Contraseña nueva/);
const tarjeta = () => screen.findByRole('dialog', { name: /hay que volver a entrar/ });
const enLaTarjeta = async () => within(await tarjeta());
const noHayTarjeta = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
const pulsar = async (name: string) =>
  userEvent.click((await enLaTarjeta()).getByRole('button', { name }));
const campoDeLaContrasena = async () => (await enLaTarjeta()).findByLabelText('Contraseña');
const escribirContrasena = async () =>
  userEvent.type(await campoDeLaContrasena(), `${CONTRASENA}{Enter}`);

function simularCambio(...respuestas: (() => Response)[]) {
  const recibidos: unknown[] = [];
  servidorSimulado.use(
    http.put('*/api/acceso/contrasena', async ({ request }) => {
      const responder = respuestas[recibidos.length] ?? responderVacio;
      recibidos.push(await request.json());
      return responder();
    }),
  );
  return recibidos;
}

async function caducarAlGuardar() {
  const pintado = pintarRutas(FORMULARIO);
  await userEvent.type(await campoNuevo(), NUEVA);
  caducar();
  await userEvent.click(screen.getByRole('button', { name: 'Cambiar la contraseña' }));
  await tarjeta();
  return pintado;
}

async function caducarAlVolver(direccion = '/configuracion') {
  const pintado = pintarRutas(direccion);
  await screen.findByRole('heading', { level: 1 });
  caducar();
  act(() => void pintado.clienteDeConsultas.invalidateQueries());
  await tarjeta();
  return pintado;
}

function dejarEntrar() {
  return simularEnvio('/entrar', () => {
    simularSesion();
    return responderCon({ siguiente: 'oficina' })();
  });
}

describe('al volver a entrar', () => {
  it('sigue donde estaba, y lo que se guardaba se repite una sola vez', async () => {
    const cambios = simularCambio(fallarCon('SIN_SESION'));
    const entradas = dejarEntrar();
    const { enrutador } = await caducarAlGuardar();
    expect(enrutador.state.location.pathname).toBe(FORMULARIO);
    expect(await campoNuevo()).toHaveValue(NUEVA);
    expect((await enLaTarjeta()).getByLabelText('Correo')).toHaveValue(SESION.correo);
    await waitFor(async () => expect(await campoDeLaContrasena()).toHaveFocus());

    await escribirContrasena();

    expect(await screen.findByText(/^Contraseña cambiada/)).toBeVisible();
    expect(cambios).toEqual([{ contrasena: NUEVA }, { contrasena: NUEVA }]);
    expect(entradas).toEqual([{ correo: SESION.correo, contrasena: CONTRASENA }]);
    await noHayTarjeta();
    await waitFor(() => expect(oidos).toEqual(['ha-entrado']));
  });

  it('pide también el código si toca, y se puede volver atrás', async () => {
    simularEnvio('/entrar', responderCon({ siguiente: 'codigo' }));
    const codigos = simularEnvio('/codigo', () => {
      simularSesion();
      return responderVacio();
    });
    await caducarAlVolver();
    await escribirContrasena();
    await pulsar('Volver');
    await escribirContrasena();

    await userEvent.type(
      await (await enLaTarjeta()).findByLabelText('Código de 6 cifras'),
      '123456',
    );

    await noHayTarjeta();
    expect(codigos).toEqual([{ codigo: '123456', confiar: false }]);
  });

  it('con uno de recuperación también sigue donde estaba', async () => {
    simularEnvio('/entrar', responderCon({ siguiente: 'codigo' }));
    simularEnvio('/codigo', () => {
      simularSesion();
      return responderVacio();
    });
    const { enrutador } = await caducarAlVolver();
    await escribirContrasena();
    await (await enLaTarjeta()).findByLabelText('Código de 6 cifras');
    await pulsar('No tengo el móvil');
    await userEvent.type(
      (await enLaTarjeta()).getByLabelText('Código de recuperación'),
      'abcd-1234-wxyz{Enter}',
    );

    await noHayTarjeta();
    expect(enrutador.state.location.pathname).toBe('/configuracion');
  });

  it('si el código tarda demasiado, vuelve a la contraseña y lo explica', async () => {
    simularEnvio('/entrar', responderCon({ siguiente: 'codigo' }));
    simularEnvio('/codigo', fallarCon('PASO_CADUCADO'));
    await caducarAlVolver();
    await escribirContrasena();

    await userEvent.type(
      await (await enLaTarjeta()).findByLabelText('Código de 6 cifras'),
      '123456',
    );

    expect(await (await enLaTarjeta()).findByRole('alert')).toHaveTextContent('Ha pasado un rato');
    expect(await campoDeLaContrasena()).toHaveValue('');
  });

  it.each([
    [fallarCon('CREDENCIALES_NO_VALIDAS'), /Mensaje de CREDENCIALES_NO_VALIDAS/],
    [sinConexion, /^No hay conexión con la oficina/],
    [fallarCon('ERROR_INTERNO'), /Mensaje de ERROR_INTERNO/],
  ])('si no puede entrar lo dice ahí mismo, y puede repetir', async (fallar, mensaje) => {
    const { enrutador } = await caducarAlVolver();
    simularEnvio('/entrar', fallar);
    await escribirContrasena();

    expect(await (await enLaTarjeta()).findByRole('alert')).toHaveTextContent(mensaje);
    expect(enrutador.state.location.pathname).toBe('/configuracion');
    dejarEntrar();
    await pulsar('Entrar');
    await noHayTarjeta();
  });

  it('tras varios fallos hay que esperar, sin perder la pantalla', async () => {
    await caducarAlVolver();
    simularEnvio('/entrar', fallarCon('DEMASIADOS_INTENTOS', { esperaEnSegundos: 30 }));

    await escribirContrasena();

    expect(await (await enLaTarjeta()).findByRole('timer')).toHaveTextContent('Faltan 30 segundos');
    expect((await enLaTarjeta()).getByRole('button', { name: 'Volver a probar' })).toBeDisabled();
  });
});

const esperarALosAccesos = (clienteDeConsultas: QueryClient) =>
  waitFor(() =>
    expect(
      clienteDeConsultas.getQueriesData({ queryKey: ['accesos'] }).filter(([, datos]) => datos),
    ).toHaveLength(1),
  );

describe('cuándo sale', () => {
  it('varias peticiones a la vez abren una sola tarjeta, y todas siguen', async () => {
    const pedidas: string[] = [];
    const { clienteDeConsultas } = pintarRutas('/configuracion');
    const dejarDeMirar = new QueryObserver(clienteDeConsultas, {
      queryKey: ['accesos', 'lista', 2],
      queryFn: ({ signal }) => pedirAccesos(2, signal),
    }).subscribe(() => undefined);
    await waitFor(() =>
      expect(
        clienteDeConsultas.getQueriesData({ queryKey: ['accesos'] }).filter(([, datos]) => datos),
      ).toHaveLength(2),
    );
    caducar();
    servidorSimulado.use(
      http.get('*/api/acceso/accesos', ({ request }) => {
        pedidas.push(new URL(request.url).search);
        return pedidas.length <= 2 ? fallarCon('SIN_SESION')() : undefined;
      }),
    );
    act(() => void clienteDeConsultas.invalidateQueries({ queryKey: ['accesos'] }));
    await tarjeta();
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    const entradas = dejarEntrar();

    await escribirContrasena();

    await noHayTarjeta();
    expect(entradas).toHaveLength(1);
    await waitFor(() => {
      for (const pagina of ['?pagina=1', '?pagina=2']) {
        expect(pedidas.filter((pedida) => pedida === pagina)).toHaveLength(2);
      }
    });
    dejarDeMirar();
  });

  it('un segundo rechazo después de entrar no abre otra ni se repite sin fin', async () => {
    const cambios = simularCambio(fallarCon('SIN_SESION'), fallarCon('SIN_SESION'));
    dejarEntrar();
    await caducarAlGuardar();

    await escribirContrasena();

    expect(await screen.findByText('Mensaje de SIN_SESION.')).toBeVisible();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(cambios).toHaveLength(2);
  });

  it('si otra pestaña ya ha renovado la sesión, repite sin preguntar', async () => {
    const cambios = simularCambio(fallarCon('SESION_CERRADA'));
    pintarRutas(FORMULARIO);
    await userEvent.type(await campoNuevo(), NUEVA);

    await userEvent.click(screen.getByRole('button', { name: 'Cambiar la contraseña' }));

    expect(await screen.findByText(/^Contraseña cambiada/)).toBeVisible();
    expect(cambios).toHaveLength(2);
  });

  it.each([
    ['un corte de internet', sinConexion],
    ['un fallo nuestro', fallarCon('ERROR_INTERNO')],
  ])('%s no es una sesión caducada', async (_caso, fallar) => {
    const { clienteDeConsultas } = pintarRutas('/');
    await screen.findByRole('heading', { name: 'La oficina' });
    simularSesion(fallar);

    await act(() => clienteDeConsultas.invalidateQueries());

    expect(screen.getByRole('heading', { name: 'La oficina' })).toBeVisible();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('si se corta la conexión justo al caducar, dice eso y conserva lo escrito', async () => {
    simularCambio(fallarCon('SIN_SESION'));
    pintarRutas(FORMULARIO);
    await userEvent.type(await campoNuevo(), NUEVA);
    simularSesion(sinConexion);

    await userEvent.click(screen.getByRole('button', { name: 'Cambiar la contraseña' }));

    expect(await screen.findByText(/^No hay conexión con la oficina/)).toBeVisible();
    expect(await campoNuevo()).toHaveValue(NUEVA);
  });

  it('Esc no la cierra, y si el navegador la cierra, vuelve', async () => {
    await caducarAlVolver();
    await userEvent.keyboard('{Escape}');
    const capa = await tarjeta();
    expect(capa).toHaveAttribute('open');

    act(() => {
      capa.removeAttribute('open');
      capa.dispatchEvent(new Event('close'));
    });

    expect(capa).toHaveAttribute('open');
  });
});

describe('cuando no es ella, o la ha cerrado ella', () => {
  it('«No soy yo» avisa de lo que se pierde, y no deja rastro', async () => {
    const { enrutador, clienteDeConsultas } = await caducarAlVolver();
    await pulsar('No soy yo');
    expect((await enLaTarjeta()).getByText(/^Se perderá lo que haya a medias/)).toHaveFocus();
    await pulsar('Volver');
    expect(await campoDeLaContrasena()).toBeVisible();
    await pulsar('No soy yo');

    await pulsar('Salir y entrar con otra cuenta');

    await waitFor(() => expect(enrutador.state.location).toMatchObject({ pathname: '/entrar' }));
    expect(enrutador.state.location.search).toBe('');
    expect(await screen.findByLabelText('Correo')).toHaveValue('');
    await noHayTarjeta();
    await waitFor(() => expect(clienteDeConsultas.getQueryCache().getAll()).toEqual([]));
    await waitFor(() => expect(oidos).toEqual(['ha-salido']));
    expect(document.body).not.toHaveTextContent(SESION.correo);
  });
});

const UN_ACCESO = '/configuracion/accesos/0198f3a2-7c1e-7d3a-9b2f-4a5b6c7d8e9f';
const seExplicaQueSeHaCerrado = () =>
  screen.findByRole('heading', { level: 1, name: /^Esta sesión se ha cerrado desde otro sitio/ });

async function entrarDeNuevo() {
  await userEvent.type(screen.getByLabelText('Correo'), SESION.correo);
  await userEvent.type(screen.getByLabelText('Contraseña'), `${CONTRASENA}{Enter}`);
}

describe('cuando la cierran desde otro dispositivo', () => {
  it.each(['/gastos', '/configuracion', '/configuracion/codigos', UN_ACCESO])(
    'abrir %s lleva a la pantalla de sesión caducada, y al entrar se queda ahí',
    async (direccion) => {
      simularSesion(fallarCon('SESION_CERRADA'));
      const { enrutador } = pintarRutas(direccion);

      expect(await seExplicaQueSeHaCerrado()).toBeVisible();
      expect(enrutador.state.location.pathname).toBe('/sesion-caducada');
      expect(screen.getByLabelText('Correo')).toHaveValue('');
      dejarEntrar();
      await entrarDeNuevo();

      await waitFor(() => expect(enrutador.state.location.pathname).toBe(direccion));
    },
  );

  it.each(['?volver=//malo.example', '?volver=/entrar', '?volver=/marketing'])(
    'con %s, al entrar va a la oficina',
    async (busqueda) => {
      const { enrutador } = pintarRutas(`/sesion-caducada${busqueda}`);
      await seExplicaQueSeHaCerrado();
      dejarEntrar();
      await entrarDeNuevo();

      await waitFor(() => expect(enrutador.state.location.pathname).toBe('/'));
    },
  );

  it('cualquier petición lleva también ahí, sin tarjeta encima', async () => {
    const { enrutador, clienteDeConsultas } = pintarRutas('/configuracion');
    await esperarALosAccesos(clienteDeConsultas);
    simularSesion(fallarCon('SESION_CERRADA'));

    act(() => void clienteDeConsultas.invalidateQueries());

    expect(await seExplicaQueSeHaCerrado()).toBeVisible();
    expect(enrutador.state.location).toMatchObject({
      pathname: '/sesion-caducada',
      search: '?volver=%2Fconfiguracion',
    });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('si toca el código lo pide ahí mismo, y «Volver» enseña otra vez la contraseña', async () => {
    simularEnvio('/entrar', responderCon({ siguiente: 'codigo' }));
    simularEnvio('/codigo', () => {
      simularSesion();
      return responderVacio();
    });
    const { enrutador } = pintarRutas('/sesion-caducada?volver=/configuracion');
    await seExplicaQueSeHaCerrado();
    await entrarDeNuevo();
    await userEvent.click(await screen.findByRole('button', { name: 'Volver' }));
    await userEvent.type(await screen.findByLabelText('Contraseña'), `${CONTRASENA}{Enter}`);

    await userEvent.type(await screen.findByLabelText('Código de 6 cifras'), '123456');

    await waitFor(() => expect(enrutador.state.location.pathname).toBe('/configuracion'));
  });

  it('con un código de recuperación dice cuántos quedan y después vuelve', async () => {
    simularEnvio('/entrar', responderCon({ siguiente: 'codigo' }));
    simularEnvio('/codigo', () => {
      simularSesion();
      return responderVacio();
    });
    const { enrutador } = pintarRutas('/sesion-caducada?volver=/configuracion');
    await seExplicaQueSeHaCerrado();
    await entrarDeNuevo();
    await userEvent.click(await screen.findByRole('button', { name: 'No tengo el móvil' }));
    await userEvent.type(screen.getByLabelText('Código de recuperación'), 'abcd-1234-wxyz{Enter}');

    await userEvent.click(await screen.findByRole('button', { name: 'Seguir a la oficina' }));

    await waitFor(() => expect(enrutador.state.location.pathname).toBe('/configuracion'));
  });

  it('si el código tarda demasiado, vuelve a la contraseña y lo explica', async () => {
    simularEnvio('/entrar', responderCon({ siguiente: 'codigo' }));
    simularEnvio('/codigo', fallarCon('PASO_CADUCADO'));
    const { enrutador } = pintarRutas('/sesion-caducada?volver=/gastos');
    await seExplicaQueSeHaCerrado();
    await entrarDeNuevo();

    await userEvent.type(await screen.findByLabelText('Código de 6 cifras'), '123456');

    expect(await screen.findByRole('alert')).toHaveTextContent('Ha pasado un rato');
    expect(enrutador.state.location).toMatchObject({
      pathname: '/sesion-caducada',
      search: '?volver=/gastos',
    });
  });

  it('si no puede entrar lo dice ahí mismo, y se puede recuperar la contraseña', async () => {
    simularEnvio('/entrar', fallarCon('CREDENCIALES_NO_VALIDAS'));
    pintarRutas('/sesion-caducada');
    await seExplicaQueSeHaCerrado();

    await entrarDeNuevo();

    expect(await screen.findByRole('alert')).toHaveTextContent('CREDENCIALES_NO_VALIDAS');
    expect(screen.getByRole('link', { name: 'He olvidado la contraseña' })).toHaveAttribute(
      'href',
      '/contrasena-olvidada',
    );
  });

  it('si además pulsa «Cerrar sesión», ve la entrada normal', async () => {
    const { enrutador } = pintarRutas('/configuracion');
    const cerrar = await screen.findByRole('button', { name: 'Cerrar sesión' });
    simularSesion(fallarCon('SESION_CERRADA'));
    simularEnvio('/salir', fallarCon('SESION_CERRADA'));

    await userEvent.click(cerrar);

    expect(await screen.findByText('Tu oficina te espera')).toBeVisible();
    expect(enrutador.state.location).toMatchObject({ pathname: '/entrar', search: '' });
  });
});

const MINUTO = 60_000;
const volverALaPestana = () => document.dispatchEvent(new Event('visibilitychange'));

function simularMirada(responder: () => Response = responderVacio) {
  const miradas = vi.fn<() => void>();
  servidorSimulado.use(
    http.get('*/api/acceso/sesion/sigue-abierta', () => {
      miradas();
      return responder();
    }),
  );
  return miradas;
}

async function pintarLaConfiguracion() {
  const pintado = pintarRutas('/configuracion');
  await esperarALosAccesos(pintado.clienteDeConsultas);
  return pintado;
}

describe('sin tocar nada', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('si la han cerrado desde otro sitio, al volver a la pestaña se borra todo y se explica', async () => {
    const { enrutador, clienteDeConsultas } = await pintarLaConfiguracion();
    simularMirada(fallarCon('SESION_CERRADA'));
    simularSesion(fallarCon('SESION_CERRADA'));

    volverALaPestana();

    expect(await seExplicaQueSeHaCerrado()).toBeVisible();
    expect(enrutador.state.location.pathname).toBe('/sesion-caducada');
    await waitFor(() => expect(clienteDeConsultas.getQueryCache().getAll()).toEqual([]));
    expect(document.body).not.toHaveTextContent(SESION.correo);
  });

  it('también se mira cada minuto, mientras se ve', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true, toFake: ['setInterval', 'clearInterval'] });
    const miradas = simularMirada();
    await pintarLaConfiguracion();

    await act(() => vi.advanceTimersByTimeAsync(MINUTO));
    await waitFor(() => expect(miradas).toHaveBeenCalledOnce());

    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    await act(() => vi.advanceTimersByTimeAsync(3 * MINUTO));
    volverALaPestana();
    expect(miradas).toHaveBeenCalledOnce();
  });

  it('si solo ha caducado, sale la tarjeta y lo que hay se conserva', async () => {
    await pintarLaConfiguracion();
    simularMirada(fallarCon('SIN_SESION'));
    caducar();

    volverALaPestana();

    expect(await tarjeta()).toBeVisible();
  });

  it.each([
    ['sin conexión', sinConexion],
    ['un fallo nuestro', fallarCon('ERROR_INTERNO')],
  ])('%s no cuenta como cerrada', async (_caso, responder) => {
    const { enrutador } = await pintarLaConfiguracion();
    const miradas = simularMirada(responder);

    volverALaPestana();

    await waitFor(() => expect(miradas).toHaveBeenCalledOnce());
    await act(async () => undefined);
    expect(enrutador.state.location.pathname).toBe('/configuracion');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('si al confirmarlo se corta la conexión, tampoco', async () => {
    const { enrutador } = await pintarLaConfiguracion();
    simularMirada(fallarCon('SESION_CERRADA'));
    const comprobada = vi.fn<() => void>();
    simularSesion(() => {
      comprobada();
      return sinConexion();
    });

    volverALaPestana();

    await waitFor(() => expect(comprobada).toHaveBeenCalled());
    await act(async () => undefined);
    expect(enrutador.state.location.pathname).toBe('/configuracion');
  });
});

describe('con varias pestañas', () => {
  it('al entrar en otra, esta se abre sola', async () => {
    const { enrutador } = await caducarAlVolver();
    simularSesion();

    contarDesdeOtraPestana('ha-entrado');

    await noHayTarjeta();
    expect(enrutador.state.location.pathname).toBe('/configuracion');
  });

  it('si en la otra no se ha llegado a abrir, esta sigue esperando', async () => {
    await caducarAlVolver();
    const comprobada = vi.fn<() => void>();
    simularSesion(() => {
      comprobada();
      return fallarCon('SIN_SESION')();
    });

    contarDesdeOtraPestana('ha-entrado');

    await waitFor(() => expect(comprobada).toHaveBeenCalled());
    expect(await tarjeta()).toBeVisible();
  });

  it('si en la otra ha entrado otra cuenta, aquí se vacía todo', async () => {
    const { enrutador } = await caducarAlVolver();
    simularSesion(responderCon({ ...SESION, correo: 'otra@ejemplo.test' }));

    contarDesdeOtraPestana('ha-entrado');

    expect(await screen.findByRole('heading', { name: 'La oficina' })).toBeVisible();
    expect(enrutador.state.location.pathname).toBe('/');
    await noHayTarjeta();
  });

  it('si ya estaba dentro, que entre en otra no cambia nada', async () => {
    pintarRutas('/');
    await screen.findByRole('heading', { name: 'La oficina' });

    contarDesdeOtraPestana('ha-entrado');
    contarDesdeOtraPestana('otra cosa');

    await waitFor(() => expect(screen.getByRole('heading', { name: 'La oficina' })).toBeVisible());
  });

  it('al cerrar sesión en otra, esta también se cierra y no guarda nada', async () => {
    const { enrutador, clienteDeConsultas } = pintarRutas('/configuracion');
    await esperarALosAccesos(clienteDeConsultas);
    caducar();

    contarDesdeOtraPestana('ha-salido');

    await waitFor(() => expect(enrutador.state.location.pathname).toBe('/entrar'));
    await waitFor(() => expect(clienteDeConsultas.getQueryCache().getAll()).toEqual([]));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('al cerrar sesión en esta, se lo dice a las demás', async () => {
    simularEnvio('/salir');
    pintarRutas('/configuracion');

    await userEvent.click(await screen.findByRole('button', { name: 'Cerrar sesión' }));

    await waitFor(() => expect(oidos).toEqual(['ha-salido']));
  });

  it('una que estaba en la entrada pasa dentro al entrar en otra', async () => {
    const { enrutador } = pintarRutas('/entrar');
    await screen.findByLabelText('Correo');

    contarDesdeOtraPestana('ha-salido');
    contarDesdeOtraPestana('ha-entrado');

    await waitFor(() => expect(enrutador.state.location.pathname).toBe('/'));
  });
});
