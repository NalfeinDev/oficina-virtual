import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  fallarCon,
  noResponder,
  PETICION_ID,
  responderCon,
  simularEnvio,
  simularSesion,
  sinConexion,
} from '../pruebas/api-simulada';
import { mirarAKiro } from '../pruebas/mirar-a-kiro';
import { pintarRutas } from '../pruebas/pintar-rutas';

vi.mock(import('./PaginaOficina'), () => ({ PaginaOficina: () => <h1>La oficina</h1> }));

const SECRETO_DEL_ENLACE = 'secreto-inventado';
const CONTRASENA = 'cuatro patos en bicicleta';
const CLAVE = 'ABCDEFGHJKLMNPQRSTUVWXYZ234567AB';
const DIRECCION = `otpauth://totp/localhost:vera%40ejemplo.test?issuer=localhost&secret=${CLAVE}`;
const CODIGOS = Array.from({ length: 10 }, (_, numero) => `AAAA-BBBB-CCC${numero}`);

const ABRE = responderCon({ nombre: 'Vera', correo: 'vera@ejemplo.test' });
const DA_LA_CLAVE = responderCon({ secreto: CLAVE, direccion: DIRECCION });
const DA_LOS_CODIGOS = responderCon({ codigos: CODIGOS });

const campoContrasena = () => screen.findByLabelText('Contraseña');
const campoCodigo = () => screen.findByLabelText('Código de 6 cifras');
const tituloDeLaPantalla = (name: string) => screen.findByRole('heading', { level: 1, name });
const pulsar = (name: string) => userEvent.click(screen.getByRole('button', { name }));

function intentarSalir(): boolean {
  const evento = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(evento);
  return evento.defaultPrevented;
}

function abrirElEnlace() {
  return pintarRutas(`/alta#${SECRETO_DEL_ENLACE}`);
}

async function ponerLaContrasena() {
  simularEnvio('/alta/abrir', ABRE);
  simularEnvio('/alta/contrasena', DA_LA_CLAVE);
  const pintado = abrirElEnlace();
  await userEvent.type(await campoContrasena(), `${CONTRASENA}{Enter}`);
  return pintado;
}

async function llegarAlCodigo() {
  const pintado = await ponerLaContrasena();
  await campoCodigo();
  return pintado;
}

async function llegarALaClaveEnElMovil(userAgent: string) {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
  const pintado = await ponerLaContrasena();
  await tituloDeLaPantalla('Añade el código a tu móvil');
  return pintado;
}

async function llegarALosCodigos() {
  simularEnvio('/alta/terminar', DA_LOS_CODIGOS);
  const pintado = await llegarAlCodigo();
  await userEvent.type(await campoCodigo(), '123456{Enter}');
  await screen.findByRole('heading', { name: 'Guarda tus códigos de recuperación' });
  return pintado;
}

afterEach(() => vi.restoreAllMocks());

describe('el enlace', () => {
  it('se quita de la barra al leerlo y viaja en el cuerpo', async () => {
    const recibidos = simularEnvio('/alta/abrir', ABRE);
    const { enrutador } = abrirElEnlace();

    expect(await screen.findByText(/¡Qué alegría verte, Vera!/)).toBeVisible();
    expect(recibidos).toEqual([{ secreto: SECRETO_DEL_ENLACE }]);
    expect(enrutador.state.location).toMatchObject({ pathname: '/alta', search: '', hash: '' });
    expect(JSON.stringify(enrutador.state.location)).not.toContain(SECRETO_DEL_ENLACE);
  });

  it('ya no está en la barra mientras se comprueba', async () => {
    simularEnvio('/alta/abrir', noResponder);
    const { enrutador } = abrirElEnlace();

    expect(await screen.findByText('Preparando tu sitio…')).toBeVisible();
    expect(enrutador.state.location.hash).toBe('');
  });

  it.each([
    ['sin su código', '/alta', ABRE],
    ['con un código imposible', '/alta#x', fallarCon('DATOS_NO_VALIDOS')],
  ])('%s dice que le falta un trozo', async (_, direccion, responder) => {
    simularEnvio('/alta/abrir', responder);
    pintarRutas(direccion);

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('no está completo');
  });

  it('usada o caducada, explica a quién pedirle otra invitación y deja ir a entrar', async () => {
    simularEnvio('/alta/abrir', fallarCon('ENLACE_NO_VALIDO'));
    const { enrutador } = abrirElEnlace();
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'ya se ha usado o ha caducado. Pídele otra a Ignacio.',
    );

    await pulsar('Ir a entrar');

    expect(enrutador.state.location.pathname).toBe('/entrar');
  });

  it('sin conexión se puede reintentar sin volver a abrirlo', async () => {
    simularEnvio('/alta/abrir', sinConexion, ABRE);
    abrirElEnlace();
    await screen.findByText(/No hay conexión con la oficina/);

    await pulsar('Reintentar');

    expect(await campoContrasena()).toBeVisible();
  });

  it('otro enlace en la misma pestaña también se abre', async () => {
    const recibidos = simularEnvio('/alta/abrir', fallarCon('ENLACE_NO_VALIDO'), ABRE);
    const { enrutador } = abrirElEnlace();
    await screen.findByRole('button', { name: 'Ir a entrar' });

    await act(() => enrutador.navigate('/alta#otro-secreto'));

    expect(await campoContrasena()).toBeVisible();
    expect(recibidos.at(-1)).toEqual({ secreto: 'otro-secreto' });
  });
});

describe('paso 1, la contraseña', () => {
  it('ayuda al gestor: correo a la vista y contraseña nueva', async () => {
    simularEnvio('/alta/abrir', ABRE);
    abrirElEnlace();

    expect(await campoContrasena()).toHaveAttribute('autocomplete', 'new-password');
    expect(screen.getByText('Tu cuenta:', { exact: false })).toHaveTextContent(
      'Tu cuenta: vera@ejemplo.test',
    );
    const usuario = screen.getByDisplayValue('vera@ejemplo.test');
    expect(usuario).toHaveAttribute('autocomplete', 'username');
    expect(usuario).toHaveAttribute('readonly');
    expect(screen.getAllByRole('textbox', { hidden: true })).toContain(usuario);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.getByText('Paso 1 de 3')).toBeVisible();
  });

  it.each(['', 'a'.repeat(14)])('«%s» es corta, y no se envía', async (corta) => {
    simularEnvio('/alta/abrir', ABRE);
    const recibidos = simularEnvio('/alta/contrasena', DA_LA_CLAVE);
    abrirElEnlace();
    await userEvent.type(await campoContrasena(), `${corta}{Enter}`);

    await waitFor(async () =>
      expect(await campoContrasena()).toHaveAccessibleDescription('Al menos, 15 caracteres.'),
    );
    expect(await campoContrasena()).toBeInvalid();
    expect(recibidos).toEqual([]);

    await userEvent.type(await campoContrasena(), 'b');
    expect(await campoContrasena()).toBeValid();
    expect(await campoContrasena()).not.toHaveAccessibleDescription('Al menos, 15 caracteres.');
  });

  it('dice cuánto falta mientras escribe, y al lector de pantalla solo cuando llega', async () => {
    simularEnvio('/alta/abrir', ABRE);
    abrirElEnlace();
    const campo = await campoContrasena();
    const avisos = screen.getByRole('status');
    expect(campo).toHaveAccessibleDescription(/^15 caracteres o más/);

    await userEvent.type(campo, 'a'.repeat(9));
    expect(campo).toHaveAccessibleDescription('Te faltan 6.');
    expect(avisos).toBeEmptyDOMElement();

    await userEvent.type(campo, 'a'.repeat(6));
    expect(campo).toHaveAccessibleDescription('¡Larga de sobra!');
    expect(avisos).toHaveTextContent('La contraseña ya es bastante larga.');
  });

  it('Kiro se asoma y se tapa los ojos en la contraseña', async () => {
    simularEnvio('/alta/abrir', ABRE);
    abrirElEnlace();
    await campoContrasena();
    expect(mirarAKiro()).toEqual(['kiro-asomado']);

    await userEvent.click(await campoContrasena());

    await waitFor(() => expect(mirarAKiro()).toEqual(['kiro-sinmirar']));
  });

  it('si la API la rechaza, dice por qué junto al campo y conserva lo escrito', async () => {
    const motivo = 'Esta contraseña ya se ha filtrado en otros sitios. Elige otra.';
    simularEnvio('/alta/abrir', ABRE);
    simularEnvio(
      '/alta/contrasena',
      fallarCon('DATOS_NO_VALIDOS', { campos: { contrasena: [motivo] } }),
    );
    abrirElEnlace();
    await userEvent.type(await campoContrasena(), `${CONTRASENA}{Enter}`);

    await waitFor(async () => expect(await campoContrasena()).toHaveAccessibleDescription(motivo));
    expect(screen.getByRole('status')).toHaveTextContent(motivo);
    expect(await campoContrasena()).toHaveValue(CONTRASENA);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('sin conexión conserva lo escrito', async () => {
    simularEnvio('/alta/abrir', ABRE);
    simularEnvio('/alta/contrasena', sinConexion);
    abrirElEnlace();
    await userEvent.type(await campoContrasena(), `${CONTRASENA}{Enter}`);

    expect(await screen.findByRole('alert')).toHaveTextContent(/No hay conexión/);
    expect(await campoContrasena()).toHaveValue(CONTRASENA);
  });

  it('un fallo nuestro enseña su código, y al reintentar sigue lo escrito', async () => {
    simularEnvio('/alta/abrir', ABRE);
    simularEnvio('/alta/contrasena', fallarCon('ERROR_INTERNO'));
    abrirElEnlace();
    await userEvent.type(await campoContrasena(), `${CONTRASENA}{Enter}`);
    expect(await screen.findByText(PETICION_ID)).toBeVisible();

    await pulsar('Reintentar');

    expect(await campoContrasena()).toHaveValue(CONTRASENA);
  });

  it('si se recarga a medias, se puede seguir y lo explica', async () => {
    simularEnvio('/alta/contrasena', DA_LA_CLAVE);
    pintarRutas({ pathname: '/alta', state: { alta: 'enMarcha' } });
    expect(await screen.findByRole('alert')).toHaveTextContent('La página se ha recargado');

    await userEvent.type(await campoContrasena(), `${CONTRASENA}{Enter}`);

    expect(await campoCodigo()).toBeVisible();
  });
});

describe('paso 2, el código', () => {
  it.each([
    ['iPhone', 'Añadir a Contraseñas', DIRECCION.replace('otpauth:', 'apple-otpauth:')],
    ['Android', 'Abrir mi aplicación de códigos', DIRECCION],
  ])('en %s ofrece «%s», y la clave para copiar', async (userAgent, boton, destino) => {
    await llegarALaClaveEnElMovil(userAgent);

    expect(screen.getByText(boton)).toHaveAttribute('href', destino);
    expect(screen.getByRole('button', { name: 'Copiar la clave' })).toBeVisible();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    await pulsar('Ver el QR para otro móvil');
    expect(screen.getByRole('img', { name: /Código QR/ })).toBeVisible();
  });

  it('en el ordenador enseña el QR, y copia la clave sin espacios', async () => {
    await llegarAlCodigo();
    expect(screen.getByRole('img', { name: /Código QR/ })).toBeVisible();
    expect(screen.queryByText(/ABCD EFGH/)).not.toBeInTheDocument();
    await pulsar('No puedo escanearlo');
    expect(screen.getByText('ABCD EFGH JKLM NPQR STUV WXYZ 2345 67AB')).toBeVisible();

    await userEvent.setup().click(screen.getByRole('button', { name: 'Copiar la clave' }));

    expect(await screen.findByText('Copiado')).toBeVisible();
    expect(await navigator.clipboard.readText()).toBe(CLAVE);
  });

  it('se puede pegar con un espacio en medio', async () => {
    const recibidos = simularEnvio('/alta/terminar', DA_LOS_CODIGOS);
    await llegarAlCodigo();
    await userEvent.click(await campoCodigo());
    await userEvent.paste('123 456');

    expect(await screen.findByText(CODIGOS[0] ?? '')).toBeVisible();
    expect(recibidos).toEqual([{ codigo: '123456' }]);
  });

  it('vacío, pide las 6 cifras', async () => {
    await llegarAlCodigo();
    await pulsar('Comprobar el código');

    expect(await screen.findByText('Escribe las 6 cifras del código.')).toBeVisible();
  });

  it.each([
    ['malo', fallarCon('CODIGO_NO_VALIDO'), 'Mensaje de CODIGO_NO_VALIDO.', ''],
    ['sin conexión', sinConexion, /No hay conexión/, '123456'],
  ])('%s, conserva la clave y se vuelve a probar', async (_, responder, texto, queda) => {
    simularEnvio('/alta/terminar', responder, DA_LOS_CODIGOS);
    await llegarAlCodigo();
    await userEvent.type(await campoCodigo(), '123456{Enter}');
    expect(await screen.findByRole('alert')).toHaveTextContent(texto);
    expect(screen.getByRole('img', { name: /Código QR/ })).toBeVisible();
    await waitFor(async () => expect(await campoCodigo()).toHaveFocus());
    expect(await campoCodigo()).toHaveValue(queda);

    if (queda) await pulsar('Comprobar el código');
    else await userEvent.type(await campoCodigo(), '654321');

    expect(await screen.findByText(CODIGOS[0] ?? '')).toBeVisible();
  });

  it('si el tiempo se acaba, dice que vuelva a abrir la invitación', async () => {
    simularEnvio('/alta/terminar', fallarCon('ALTA_CADUCADA'));
    const { enrutador } = await llegarAlCodigo();
    await userEvent.type(await campoCodigo(), '123456{Enter}');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'Vuelve a abrir la invitación',
    );

    await pulsar('Ir a entrar');

    expect(enrutador.state.location.pathname).toBe('/entrar');
  });

  it('deja elegir otra contraseña', async () => {
    await llegarAlCodigo();
    await pulsar('Elegir otra contraseña');

    expect(await campoContrasena()).toBeVisible();
  });
});

it.each([
  ['Elige tu contraseña', 1],
  ['Añade el código a tu móvil', 2],
  ['Guarda tus códigos de recuperación', 3],
])('en «%s», el paso %i va encima del título', async (titulo, paso) => {
  if (paso === 3) await llegarALosCodigos();
  else if (paso === 2) await llegarAlCodigo();
  else {
    simularEnvio('/alta/abrir', ABRE);
    abrirElEnlace();
  }

  const cabecera = await tituloDeLaPantalla(titulo);
  const numero = screen.getByText(`Paso ${paso} de 3`);
  expect(numero.compareDocumentPosition(cabecera)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

describe('paso 2 en el móvil, en dos pantallas', () => {
  it('primero la clave y después el código, sin salir del paso 2', async () => {
    await llegarALaClaveEnElMovil('Android');
    expect(screen.getByText('Paso 2 de 3')).toBeVisible();
    expect(screen.queryByLabelText('Código de 6 cifras')).not.toBeInTheDocument();

    await pulsar('Ya la he añadido');

    expect(await tituloDeLaPantalla('Escribe el código')).toHaveFocus();
    expect(screen.getByText('Paso 2 de 3')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Copiar la clave' })).not.toBeInTheDocument();
  });

  it.each(['el botón', 'el navegador'])(
    'volver con %s conserva la clave y las cifras escritas',
    async (medio) => {
      const { enrutador } = await llegarALaClaveEnElMovil('iPhone');
      await pulsar('Ya la he añadido');
      await userEvent.type(await campoCodigo(), '123');

      if (medio === 'el botón') await pulsar('Volver a la clave');
      else await act(() => enrutador.navigate(-1));

      expect(await tituloDeLaPantalla('Añade el código a tu móvil')).toHaveFocus();
      expect(screen.getByText('ABCD EFGH JKLM NPQR STUV WXYZ 2345 67AB')).toBeVisible();
      await pulsar('Ya la he añadido');
      expect(await campoCodigo()).toHaveValue('123');
    },
  );

  it('al terminar, volver atrás no lleva otra vez al código', async () => {
    simularEnvio('/alta/terminar', DA_LOS_CODIGOS);
    const { enrutador } = await llegarALaClaveEnElMovil('iPhone');
    const entrada = enrutador.state.location.key;
    await pulsar('Ya la he añadido');
    expect(enrutador.state.location.key).not.toBe(entrada);
    await userEvent.type(await campoCodigo(), '123456');

    await tituloDeLaPantalla('Guarda tus códigos de recuperación');
    await waitFor(() => expect(enrutador.state.location.state).toEqual({ alta: 'terminada' }));
  });
});

describe('paso 3, los códigos de recuperación', () => {
  it('enseña los diez, y el botón dice por qué está apagado hasta marcar la casilla', async () => {
    simularSesion();
    const { enrutador } = await llegarALosCodigos();
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(10);

    const seguir = screen.getByRole('button', { name: 'Ir a la oficina' });
    expect(seguir).toHaveAttribute('aria-disabled', 'true');
    expect(seguir).toHaveAccessibleDescription('Guárdalos y marca la casilla para seguir.');
    await userEvent.click(seguir);
    seguir.focus();
    await userEvent.keyboard('{Enter}');
    screen.getByRole('checkbox').focus();
    await userEvent.keyboard('{Enter}');
    expect(enrutador.state.location.pathname).toBe('/alta');

    await userEvent.click(screen.getByRole('checkbox'));
    expect(seguir).not.toHaveAttribute('aria-disabled', 'true');
    expect(seguir).not.toHaveAccessibleDescription();
    seguir.focus();
    await userEvent.keyboard('{Enter}');

    expect(await screen.findByRole('heading', { name: 'La oficina' })).toBeVisible();
    expect(enrutador.state.location.pathname).toBe('/');
  });

  it('avisa antes de cerrar la página, hasta que están guardados', async () => {
    await llegarALosCodigos();
    expect(intentarSalir()).toBe(true);

    await userEvent.click(screen.getByRole('checkbox'));

    expect(intentarSalir()).toBe(false);
  });

  it('se descargan en un archivo con los diez', async () => {
    let archivo: Blob | undefined;
    vi.stubGlobal(
      'URL',
      class extends URL {
        static override createObjectURL(contenido: Blob) {
          archivo = contenido;
          return 'blob:inventado';
        }
        static override revokeObjectURL() {}
      },
    );
    const clic = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await llegarALosCodigos();

    await pulsar('Descargar');

    expect(clic).toHaveBeenCalledOnce();
    const texto = await archivo?.text();
    for (const codigo of CODIGOS) expect(texto).toContain(codigo);
    vi.unstubAllGlobals();
  });

  it('si se recarga después, no los repite y lleva a la oficina', async () => {
    simularSesion();
    const { enrutador } = await llegarALosCodigos();
    expect(enrutador.state.location.state).toEqual({ alta: 'terminada' });
    document.body.replaceChildren();
    pintarRutas({ pathname: '/alta', state: { alta: 'terminada' } });

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('ya está lista');
    expect(document.body).not.toHaveTextContent(CODIGOS[0] ?? '');
    await pulsar('Ir a la oficina');
    expect(await screen.findByRole('heading', { name: 'La oficina' })).toBeVisible();
  });
});
