import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ContrasenasFiltradasService } from '../../infraestructura/contrasenas-filtradas/contrasenas-filtradas.service.js';
import { ContrasenaNuevaService } from './contrasena-nueva.service.js';

const DATOS = { correo: 'vera@ejemplo.test', nombre: 'Vera' };
const servicio = new ContrasenaNuevaService(new ContrasenasFiltradasService());
const pedir = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal('fetch', pedir);
  pedir.mockImplementation(async () => new Response(''));
});

afterEach(() => {
  vi.unstubAllGlobals();
  pedir.mockReset();
});

it('una frase propia, que no se ha filtrado, vale', async () => {
  await expect(
    servicio.exigirQueSeaSegura('cuatro patos en bicicleta', DATOS),
  ).resolves.toBeUndefined();
});

it.each([
  ['con su nombre', 'vera tiene cuatro patos', 'tu nombre'],
  ['filtrada', 'passwordpassword', 'filtrado'],
])('una contraseña %s se rechaza y dice por qué', async (_caso, contrasena, motivo) => {
  await expect(servicio.exigirQueSeaSegura(contrasena, DATOS)).rejects.toMatchObject({
    codigo: 'DATOS_NO_VALIDOS',
    detalles: { campos: { contrasena: [expect.stringContaining(motivo)] } },
  });
});

it('la que lleva sus datos no se consulta fuera', async () => {
  await expect(servicio.exigirQueSeaSegura('vera tiene cuatro patos', DATOS)).rejects.toThrow(
    'DATOS_NO_VALIDOS',
  );

  expect(pedir).not.toHaveBeenCalled();
});
