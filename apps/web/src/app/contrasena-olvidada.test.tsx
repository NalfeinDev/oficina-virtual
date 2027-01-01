import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import {
  fallarCon,
  noResponder,
  PETICION_ID,
  responderVacio,
  simularEnvio,
  sinConexion,
} from '../pruebas/api-simulada';
import { mirarAKiro } from '../pruebas/mirar-a-kiro';
import { pintarRutas } from '../pruebas/pintar-rutas';

const SECRETO = 'secreto-inventado';
const CORREO = 'vera@ejemplo.test';
const CONTRASENA = 'siete barcos de papel';

const titulo = () => screen.findByRole('heading', { level: 1 });
const campoCorreo = () => screen.getByLabelText('Correo');
const campoContrasena = () => screen.findByLabelText(/^Contraseña nueva/);
const campoCodigo = () => screen.getByLabelText('Código de 6 cifras');
const pulsar = async (name: string) => userEvent.click(await screen.findByRole('button', { name }));

function abrirElEnlace() {
  return pintarRutas(`/restablecer#${SECRETO}`);
}

async function llegarAlFormulario() {
  simularEnvio('/contrasena/comprobar-enlace', responderVacio);
  const pintado = abrirElEnlace();
  await campoContrasena();
  return pintado;
}

async function rellenar(codigo = '123456') {
  await userEvent.type(await campoContrasena(), CONTRASENA);
  await userEvent.type(campoCodigo(), codigo);
  await pulsar('Cambiar la contraseña');
}

describe('pedir el enlace', () => {
  it('manda el correo y enseña siempre la misma pantalla, sin decir si la cuenta existe', async () => {
    const recibidos = simularEnvio('/contrasena/olvidada', responderVacio);
    const { enrutador } = pintarRutas('/contrasena-olvidada');
    await screen.findByLabelText('Correo');
    await userEvent.type(campoCorreo(), ` Vera@Ejemplo.test{Enter}`);

    expect(await screen.findByText(/¡Allá va!/)).toBeVisible();
    expect(await titulo()).toHaveTextContent(/^Si ese correo es el de tu cuenta.*15 minutos/);
    expect(document.body).not.toHaveTextContent(CORREO);
    expect(recibidos).toEqual([{ correo: CORREO }]);

    await pulsar('Volver a entrar');
    expect(enrutador.state.location.pathname).toBe('/entrar');
  });

  it.each(['', 'vera'])('con «%s» señala el campo y no llama a la API', async (correo) => {
    const recibidos = simularEnvio('/contrasena/olvidada', responderVacio);
    pintarRutas('/contrasena-olvidada');
    await screen.findByLabelText('Correo');
    await userEvent.type(campoCorreo(), `${correo}{Enter}`);

    await waitFor(() => expect(campoCorreo()).toBeInvalid());
    expect(recibidos).toEqual([]);
  });

  it('mientras lo envía no deja pulsar dos veces', async () => {
    simularEnvio('/contrasena/olvidada', noResponder);
    pintarRutas('/contrasena-olvidada');
    await screen.findByLabelText('Correo');
    await userEvent.type(campoCorreo(), `${CORREO}{Enter}`);

    expect(await screen.findByRole('button', { name: 'Enviando…' })).toBeDisabled();
  });

  it('sin conexión lo dice, conserva el correo y deja repetir', async () => {
    simularEnvio('/contrasena/olvidada', sinConexion, responderVacio);
    pintarRutas('/contrasena-olvidada');
    await screen.findByLabelText('Correo');
    await userEvent.type(campoCorreo(), `${CORREO}{Enter}`);
    expect(await screen.findByRole('alert')).toHaveTextContent(/No hay conexión/);
    expect(campoCorreo()).toHaveValue(CORREO);

    await pulsar('Enviarme el enlace');

    expect(await screen.findByText(/¡Allá va!/)).toBeVisible();
  });

  it('si se ha pedido muchas veces, dice cuánto falta', async () => {
    simularEnvio(
      '/contrasena/olvidada',
      fallarCon('DEMASIADOS_INTENTOS', { esperaEnSegundos: 3600 }),
    );
    pintarRutas('/contrasena-olvidada');
    await screen.findByLabelText('Correo');
    await userEvent.type(campoCorreo(), `${CORREO}{Enter}`);

    expect(await screen.findByRole('timer')).toBeVisible();
  });

  it('un fallo nuestro enseña su código, y al reintentar sigue el correo', async () => {
    simularEnvio('/contrasena/olvidada', fallarCon('ERROR_INTERNO'));
    pintarRutas('/contrasena-olvidada');
    await screen.findByLabelText('Correo');
    await userEvent.type(campoCorreo(), `${CORREO}{Enter}`);
    expect(await screen.findByText(PETICION_ID)).toBeVisible();

    await pulsar('Reintentar');

    expect(campoCorreo()).toHaveValue(CORREO);
  });
});

describe('Kiro, asomado', () => {
  it('al pedir el enlace mira siempre', async () => {
    pintarRutas('/contrasena-olvidada');
    await screen.findByLabelText('Correo');
    await userEvent.click(campoCorreo());

    expect(mirarAKiro()).toEqual(['kiro-asomado']);
  });

  it('al elegir otra se tapa los ojos en la contraseña, también al verla, y no en el código', async () => {
    await llegarAlFormulario();
    expect(mirarAKiro()).toEqual(['kiro-asomado']);

    await userEvent.click(await campoContrasena());
    await waitFor(() => expect(mirarAKiro()).toEqual(['kiro-sinmirar']));
    await pulsar('Ver la contraseña');
    expect(mirarAKiro()).toEqual(['kiro-sinmirar']);

    await userEvent.click(campoCodigo());
    await waitFor(() => expect(mirarAKiro()).toEqual(['kiro-asomado']));
  });
});

describe('abrir el enlace', () => {
  it('se quita de la barra antes de comprobarlo, y viaja en el cuerpo', async () => {
    const recibidos = simularEnvio('/contrasena/comprobar-enlace', noResponder);
    const { enrutador } = abrirElEnlace();

    expect(await screen.findByText('Mirando tu enlace…')).toBeVisible();
    await waitFor(() => expect(recibidos).toEqual([{ secreto: SECRETO }]));
    expect(enrutador.state.location).toMatchObject({ pathname: '/restablecer', hash: '' });
    expect(JSON.stringify(enrutador.state.location)).not.toContain(SECRETO);
  });

  it('usado o caducado, lo dice antes de rellenar nada y deja pedir otro', async () => {
    simularEnvio('/contrasena/comprobar-enlace', fallarCon('ENLACE_NO_VALIDO'));
    const { enrutador } = abrirElEnlace();
    expect(await titulo()).toHaveTextContent('Ya se ha usado o ha caducado');

    await pulsar('Pedir otro enlace');

    expect(enrutador.state.location.pathname).toBe('/contrasena-olvidada');
  });

  it.each([
    ['sin su secreto', '/restablecer'],
    ['con un secreto imposible', '/restablecer#x'],
  ])('%s dice que le falta un trozo, y deja ir a entrar', async (_, direccion) => {
    simularEnvio('/contrasena/comprobar-enlace', fallarCon('DATOS_NO_VALIDOS'));
    const { enrutador } = pintarRutas(direccion);
    expect(await titulo()).toHaveTextContent('no está completo');

    await pulsar('Ir a entrar');

    expect(enrutador.state.location.pathname).toBe('/entrar');
  });

  it('sin conexión se puede reintentar sin volver al correo', async () => {
    simularEnvio('/contrasena/comprobar-enlace', sinConexion, responderVacio);
    abrirElEnlace();

    await pulsar('Reintentar');

    expect(await campoContrasena()).toBeVisible();
  });
});

describe('elegir otra', () => {
  it('tiene las ayudas del alta y las del código', async () => {
    await llegarAlFormulario();

    expect(await campoContrasena()).toHaveAttribute('autocomplete', 'new-password');
    expect(await campoContrasena()).toHaveAccessibleDescription(/15 caracteres o más/);
    expect(campoCodigo()).toHaveAttribute('autocomplete', 'one-time-code');
    expect(campoCodigo()).toHaveAttribute('inputmode', 'numeric');
  });

  it('la cambia, no deja nada en la caché y lleva a entrar', async () => {
    const recibidos = simularEnvio('/contrasena/restablecer', responderVacio);
    const { enrutador, clienteDeConsultas } = await llegarAlFormulario();
    clienteDeConsultas.setQueryData(['de otra cuenta'], 'dato');
    await rellenar('123 456');

    expect(await screen.findByText(/Cerradura nueva/)).toBeVisible();
    expect(await titulo()).toHaveTextContent('el próximo código');
    expect(recibidos).toEqual([{ secreto: SECRETO, codigo: '123456', contrasena: CONTRASENA }]);
    expect(clienteDeConsultas.getQueryData(['de otra cuenta'])).toBeUndefined();
    expect(JSON.stringify(enrutador.state.location)).not.toContain(SECRETO);

    await pulsar('Ir a entrar');
    expect(enrutador.state.location.pathname).toBe('/entrar');
  });

  it('si se recarga al acabar, sigue diciendo que está cambiada', async () => {
    pintarRutas({ pathname: '/restablecer', state: { contrasena: 'cambiada' } });

    expect(await screen.findByText(/Cerradura nueva/)).toBeVisible();
  });

  it('otro enlace en la misma pestaña, al acabar, también se abre', async () => {
    simularEnvio('/contrasena/restablecer', responderVacio);
    const { enrutador } = await llegarAlFormulario();
    await rellenar();
    await screen.findByText(/Cerradura nueva/);

    await act(() => enrutador.navigate('/restablecer#otro-secreto'));

    expect(await campoContrasena()).toHaveValue('');
  });

  it('un código malo se dice en su campo, y la contraseña no se pierde', async () => {
    simularEnvio('/contrasena/restablecer', fallarCon('CODIGO_NO_VALIDO'), responderVacio);
    await llegarAlFormulario();
    await rellenar();

    await waitFor(() =>
      expect(campoCodigo()).toHaveAccessibleDescription(/Mensaje de CODIGO_NO_VALIDO/),
    );
    expect(campoCodigo()).toBeInvalid();
    expect(campoCodigo()).toHaveFocus();
    expect(await campoContrasena()).toBeValid();
    expect(await campoContrasena()).toHaveValue(CONTRASENA);

    await waitFor(() => expect(campoCodigo()).toHaveValue(''));
    await userEvent.type(campoCodigo(), '654321');
    await pulsar('Cambiar la contraseña');
    expect(await screen.findByText(/Cerradura nueva/)).toBeVisible();
  });

  it('al completar el código no se envía solo', async () => {
    const recibidos = simularEnvio('/contrasena/restablecer', responderVacio);
    await llegarAlFormulario();
    await userEvent.type(await campoContrasena(), CONTRASENA);
    await userEvent.type(campoCodigo(), '123456');

    expect(campoCodigo()).toHaveValue('123456');
    expect(screen.getByRole('button', { name: 'Cambiar la contraseña' })).toBeEnabled();
    expect(recibidos).toEqual([]);
  });

  it('una contraseña filtrada se dice en el suyo, y el código sigue', async () => {
    const motivo = 'Esta contraseña ya se ha filtrado en otros sitios. Elige otra.';
    simularEnvio(
      '/contrasena/restablecer',
      fallarCon('DATOS_NO_VALIDOS', { campos: { contrasena: [motivo] } }),
    );
    await llegarAlFormulario();
    await rellenar();

    await waitFor(async () => expect(await campoContrasena()).toHaveAccessibleDescription(motivo));
    expect(await campoContrasena()).toHaveFocus();
    expect(campoCodigo()).toBeValid();
    expect(campoCodigo()).toHaveValue('123456');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('corta y sin código, señala los dos y no llama', async () => {
    const recibidos = simularEnvio('/contrasena/restablecer', responderVacio);
    await llegarAlFormulario();
    await userEvent.type(await campoContrasena(), 'a'.repeat(14));
    await pulsar('Cambiar la contraseña');

    await waitFor(async () =>
      expect(await campoContrasena()).toHaveAccessibleDescription('Al menos, 15 caracteres.'),
    );
    expect(screen.getByText(/Escribe las 6 cifras/)).toBeVisible();
    expect(recibidos).toEqual([]);
  });

  it('sin el móvil vale un código de recuperación, sin perder la contraseña', async () => {
    const recibidos = simularEnvio('/contrasena/restablecer', responderVacio);
    await llegarAlFormulario();
    await userEvent.type(await campoContrasena(), CONTRASENA);
    await pulsar('¿Sin el móvil? Usa uno de recuperación');

    const campo = screen.getByLabelText('Código de recuperación');
    expect(campo).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Usar el código del móvil' })).toBeVisible();
    await userEvent.type(campo, 'abcd-efgh-jkmn{Enter}');

    expect(await screen.findByText(/Cerradura nueva/)).toBeVisible();
    expect(recibidos).toEqual([
      { secreto: SECRETO, codigo: 'ABCDEFGHJKMN', contrasena: CONTRASENA },
    ]);
  });

  it('si aparece el móvil, se vuelve a las seis casillas', async () => {
    await llegarAlFormulario();
    await pulsar('¿Sin el móvil? Usa uno de recuperación');
    await pulsar('Usar el código del móvil');

    expect(campoCodigo()).toHaveFocus();
  });

  it('sin conexión lo dice y conserva todo', async () => {
    simularEnvio('/contrasena/restablecer', sinConexion);
    await llegarAlFormulario();
    await rellenar();

    expect(await screen.findByRole('alert')).toHaveTextContent(/No hay conexión/);
    expect(await campoContrasena()).toHaveValue(CONTRASENA);
    expect(campoCodigo()).toHaveValue('123456');
  });

  it('tras demasiados intentos hay que esperar, y lo escrito sigue', async () => {
    simularEnvio(
      '/contrasena/restablecer',
      fallarCon('DEMASIADOS_INTENTOS', { esperaEnSegundos: 1 }),
    );
    await llegarAlFormulario();
    await rellenar();
    const volver = await screen.findByRole('button', { name: 'Volver a probar' });
    await waitFor(() => expect(volver).toBeEnabled(), { timeout: 3000 });

    await userEvent.click(volver);

    expect(await campoContrasena()).toHaveValue(CONTRASENA);
  });

  it('si el enlace caduca mientras escribe, deja pedir otro', async () => {
    simularEnvio('/contrasena/restablecer', fallarCon('ENLACE_NO_VALIDO'));
    await llegarAlFormulario();
    await rellenar();

    expect(await titulo()).toHaveTextContent('Ya se ha usado o ha caducado');
    expect(screen.getByRole('button', { name: 'Pedir otro enlace' })).toBeVisible();
  });
});
