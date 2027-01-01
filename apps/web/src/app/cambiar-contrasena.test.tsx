import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

import {
  fallarCon,
  noResponder,
  responderCon,
  responderVacio,
  SESION,
  simularEnvio,
  simularSesion,
  sinConexion,
} from '../pruebas/api-simulada';
import { mirarAKiro } from '../pruebas/mirar-a-kiro';
import { pintarRutas } from '../pruebas/pintar-rutas';
import { servidorSimulado } from '../pruebas/servidor-simulado';

const ACTUAL = 'cinco patos en patinete';
const NUEVA = 'siete barcos de papel';
const CODIGO = '123456';
const VACIA = {
  elementos: [],
  pagina: 1,
  elementosPorPagina: 10,
  totalElementos: 0,
  totalPaginas: 0,
};
const FORMULARIO = '/configuracion/contrasena';

const sinIdentificar = () => simularSesion(responderCon({ ...SESION, estaIdentificada: false }));
const pedirIdentificarse = fallarCon('HAY_QUE_IDENTIFICARSE');

function simularCambio(...respuestas: (() => Response | Promise<Response>)[]) {
  const recibidos: unknown[] = [];
  servidorSimulado.use(
    http.put('*/api/acceso/contrasena', async ({ request }) => {
      const responder = respuestas[recibidos.length] ?? respuestas.at(-1) ?? responderVacio;
      recibidos.push(await request.json());
      return responder();
    }),
  );
  return recibidos;
}

beforeEach(() => {
  simularSesion();
  servidorSimulado.use(
    http.get('*/api/acceso/sesiones', responderCon(VACIA)),
    http.get('*/api/acceso/dispositivos', responderCon(VACIA)),
  );
});

const pulsar = async (name: string) => userEvent.click(await screen.findByRole('button', { name }));
const dialogo = () => screen.findByRole('alertdialog', { name: 'Confirma que eres tú' });
const enElDialogo = async () => within(await dialogo());
const noHayDialogo = () => waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
const campoNuevo = () => screen.findByLabelText('Contraseña', { selector: 'input' });
const campoActual = async () => (await enElDialogo()).getByLabelText('Tu contraseña de ahora');
const campoDelCodigo = async () => (await enElDialogo()).getByLabelText('Código de 6 cifras');
const aviso = async () => (await enElDialogo()).findByRole('alert');

async function abrirElDialogo() {
  sinIdentificar();
  const pintado = pintarRutas('/configuracion');
  await pulsar('Cambiar la contraseña');
  await dialogo();
  return pintado;
}

async function identificarse(codigo = CODIGO) {
  await userEvent.type(await campoActual(), ACTUAL);
  await userEvent.type(await campoDelCodigo(), codigo);
}

async function escribirLaNueva() {
  const pintado = pintarRutas(FORMULARIO);
  await userEvent.type(await campoNuevo(), NUEVA);
  await pulsar('Cambiar la contraseña');
  return pintado;
}

describe('antes de abrir la pantalla', () => {
  it('si se ha identificado hace poco, la abre sin preguntar', async () => {
    const { enrutador } = pintarRutas('/configuracion');

    await pulsar('Cambiar la contraseña');

    await waitFor(async () => expect(await campoNuevo()).toHaveFocus());
    expect(enrutador.state.location.pathname).toBe(FORMULARIO);
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('si no, pide la contraseña y el código, y al completarlo la abre', async () => {
    const enviados = simularEnvio('/identificar-de-nuevo');
    const { enrutador } = await abrirElDialogo();
    expect(enrutador.state.location.pathname).toBe('/configuracion');

    await identificarse();

    expect(await campoNuevo()).toBeVisible();
    expect(enviados).toEqual([{ contrasena: ACTUAL, codigo: CODIGO }]);
    await noHayDialogo();
  });

  it('cancelar o Esc no abre nada', async () => {
    const { enrutador } = await abrirElDialogo();
    await userEvent.click((await enElDialogo()).getByRole('button', { name: 'Cancelar' }));
    await noHayDialogo();

    await pulsar('Cambiar la contraseña');
    await dialogo();
    await userEvent.keyboard('{Escape}');
    await noHayDialogo();

    expect(enrutador.state.location.pathname).toBe('/configuracion');
  });

  it('sin conexión lo dice y se puede repetir', async () => {
    pintarRutas('/configuracion');
    await screen.findByRole('button', { name: 'Cambiar la contraseña' });
    simularSesion(sinConexion);

    await pulsar('Cambiar la contraseña');

    expect(await screen.findByText(/^No hay conexión con la oficina/)).toBeVisible();
    simularSesion();
    await pulsar('Cambiar la contraseña');
    expect(await campoNuevo()).toBeVisible();
  });
});

describe('el diálogo', () => {
  it('lleva el correo para el gestor de contraseñas y señala lo que falta', async () => {
    const enviados = simularEnvio('/identificar-de-nuevo');
    await abrirElDialogo();
    expect(document.querySelector('[role=alertdialog] [autocomplete=username]')).toHaveValue(
      SESION.correo,
    );

    await userEvent.click((await enElDialogo()).getByRole('button', { name: 'Confirmar' }));

    expect(await campoActual()).toHaveAccessibleDescription('Escribe tu contraseña.');
    expect(await campoDelCodigo()).toHaveAccessibleDescription(/Escribe las 6 cifras/);
    expect(enviados).toEqual([]);
  });

  it('un código repetido lo explica junto al código, sin perder la contraseña', async () => {
    simularEnvio('/identificar-de-nuevo', fallarCon('CODIGO_YA_USADO'), responderVacio);
    await abrirElDialogo();

    await identificarse();

    await waitFor(async () =>
      expect(await campoDelCodigo()).toHaveAccessibleDescription('Mensaje de CODIGO_YA_USADO.'),
    );
    expect(await campoDelCodigo()).toHaveValue('');
    expect(await campoDelCodigo()).toHaveFocus();
    expect(await campoActual()).toHaveValue(ACTUAL);
    await userEvent.type(await campoDelCodigo(), '654321');
    expect(await campoNuevo()).toBeVisible();
  });

  it('si algo no coincide no dice qué, y vuelve a la contraseña', async () => {
    simularEnvio('/identificar-de-nuevo', fallarCon('IDENTIFICACION_NO_VALIDA'));
    await abrirElDialogo();

    await identificarse();

    expect(await aviso()).toHaveTextContent('Mensaje de IDENTIFICACION_NO_VALIDA.');
    expect(await campoActual()).toHaveFocus();
    expect(await campoDelCodigo()).toHaveValue('');
  });

  it('sin el móvil vale uno de recuperación', async () => {
    const enviados = simularEnvio(
      '/identificar-de-nuevo',
      fallarCon('IDENTIFICACION_NO_VALIDA'),
      responderVacio,
    );
    await abrirElDialogo();
    await userEvent.type(await campoActual(), ACTUAL);
    await pulsar('¿Sin el móvil? Usa uno de recuperación');
    const campo = (await enElDialogo()).getByLabelText('Código de recuperación');
    expect(campo).toHaveFocus();
    await userEvent.type(campo, 'abcd-1234-wxyz');

    await pulsar('Confirmar');
    await aviso();
    expect(campo).toHaveValue('abcd-1234-wxyz');
    await pulsar('Confirmar');

    expect(await campoNuevo()).toBeVisible();
    expect(enviados.at(-1)).toEqual({ contrasena: ACTUAL, codigo: 'ABCD1234WXYZ' });
  });

  it('sin conexión sigue abierto con lo escrito', async () => {
    simularEnvio('/identificar-de-nuevo', sinConexion);
    await abrirElDialogo();

    await identificarse();

    expect(await aviso()).toHaveTextContent(/^No hay conexión/);
    expect(await campoActual()).toHaveValue(ACTUAL);
    expect(await campoDelCodigo()).toHaveValue(CODIGO);
  });

  it('tras varios fallos dice cuánto falta y no deja probar antes', async () => {
    simularEnvio(
      '/identificar-de-nuevo',
      fallarCon('DEMASIADOS_INTENTOS', { esperaEnSegundos: 1 }),
    );
    await abrirElDialogo();

    await identificarse();

    expect(await screen.findByRole('timer')).toHaveTextContent('Faltan 1 segundo');
    expect(screen.getByRole('button', { name: 'Volver a probar' })).toBeDisabled();
    await waitFor(
      () => expect(screen.getByRole('button', { name: 'Volver a probar' })).toBeEnabled(),
      { timeout: 3000 },
    );
    await pulsar('Volver a probar');
    expect((await enElDialogo()).getByRole('button', { name: 'Confirmar' })).toBeEnabled();
  });

  it('si la sesión ya no vale, va a entrar', async () => {
    simularEnvio('/identificar-de-nuevo', () => {
      simularSesion(fallarCon('SESION_CERRADA'));
      return fallarCon('SESION_CERRADA')();
    });
    const { enrutador } = await abrirElDialogo();

    await identificarse();

    await waitFor(() => expect(enrutador.state.location.pathname).toBe('/entrar'));
  });
});

describe('el cambio', () => {
  it('la cambia, vuelve a Configuración y cuenta lo que ha pasado', async () => {
    const cambios = simularCambio();

    const { enrutador } = await escribirLaNueva();

    const hecho = await screen.findByText(/^Contraseña cambiada\. Se han cerrado las demás/);
    await waitFor(() => expect(hecho).toHaveFocus());
    expect(enrutador.state.location.pathname).toBe('/configuracion');
    expect(cambios).toEqual([{ contrasena: NUEVA }]);
  });

  it('Kiro se tapa mientras escribe, y el gestor sabe de qué cuenta es', async () => {
    pintarRutas(FORMULARIO);

    await waitFor(async () => expect(await campoNuevo()).toHaveFocus());
    await waitFor(() => expect(mirarAKiro()).toEqual(['kiro-sinmirar']));
    expect(document.querySelector('[autocomplete=username]')).toHaveValue(SESION.correo);
  });

  it('una corta se señala sin enviarla', async () => {
    const cambios = simularCambio();
    pintarRutas(FORMULARIO);
    await userEvent.type(await campoNuevo(), 'corta');

    await pulsar('Cambiar la contraseña');

    expect(await campoNuevo()).toHaveAccessibleDescription('Al menos, 15 caracteres.');
    expect(cambios).toEqual([]);
  });

  it('si es la misma u otra que no vale, lo dice en el campo', async () => {
    const campos = { contrasena: ['Es la misma que ya tienes. Elige otra.'] };
    simularCambio(fallarCon('DATOS_NO_VALIDOS', { campos }));

    await escribirLaNueva();

    await waitFor(async () =>
      expect(await campoNuevo()).toHaveAccessibleDescription(campos.contrasena[0]),
    );
    expect(await campoNuevo()).toHaveFocus();
  });

  it('si han pasado los 5 minutos pregunta otra vez, y termina sin volver a escribirla', async () => {
    simularEnvio('/identificar-de-nuevo');
    const cambios = simularCambio(pedirIdentificarse, responderVacio);

    await escribirLaNueva();
    await identificarse();

    expect(await screen.findByText(/^Contraseña cambiada/)).toBeVisible();
    expect(cambios).toEqual([{ contrasena: NUEVA }, { contrasena: NUEVA }]);
  });

  it('si entonces cancela, no cambia nada y lo escrito sigue ahí', async () => {
    const cambios = simularCambio(pedirIdentificarse);
    const { enrutador } = await escribirLaNueva();

    await userEvent.click((await enElDialogo()).getByRole('button', { name: 'Cancelar' }));

    await noHayDialogo();
    expect(await campoNuevo()).toHaveValue(NUEVA);
    expect(await screen.findByRole('button', { name: 'Cambiar la contraseña' })).toBeEnabled();
    expect(cambios).toHaveLength(1);
    expect(enrutador.state.location.pathname).toBe(FORMULARIO);
  });

  it('pulsar dos veces la cambia una sola', async () => {
    const cambios = simularCambio(noResponder);
    pintarRutas(FORMULARIO);
    await userEvent.type(await campoNuevo(), NUEVA);

    await userEvent.dblClick(await screen.findByRole('button', { name: 'Cambiar la contraseña' }));

    expect(await screen.findByRole('button', { name: 'Guardando…' })).toBeDisabled();
    await waitFor(() => expect(cambios).toHaveLength(1));
  });

  it('sin conexión conserva lo escrito', async () => {
    simularCambio(sinConexion);

    await escribirLaNueva();

    expect(await screen.findByRole('alert')).toHaveTextContent(/lo que has escrito sigue aquí/);
    expect(await campoNuevo()).toHaveValue(NUEVA);
  });

  it('si falla el servidor lo cuenta, y al volver lo escrito sigue ahí', async () => {
    simularCambio(fallarCon('ERROR_INTERNO'));
    await escribirLaNueva();

    await pulsar('Reintentar');

    expect(await campoNuevo()).toHaveValue(NUEVA);
  });

  it('si la sesión ya no vale, va a entrar', async () => {
    simularCambio(() => {
      simularSesion(fallarCon('SESION_CERRADA'));
      return fallarCon('SESION_CERRADA')();
    });

    const { enrutador } = await escribirLaNueva();

    await waitFor(() => expect(enrutador.state.location.pathname).toBe('/entrar'));
  });

  it('cancelar vuelve a Configuración', async () => {
    const { enrutador } = pintarRutas(FORMULARIO);

    await pulsar('Cancelar');

    await waitFor(() => expect(enrutador.state.location.pathname).toBe('/configuracion'));
    expect(screen.queryByText(/^Contraseña cambiada/)).toBeNull();
  });
});
