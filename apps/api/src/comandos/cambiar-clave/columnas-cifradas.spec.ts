import { beforeEach, expect, it, vi } from 'vitest';

import { accesosPendientes, BaseFalsa, usuarias } from '../../../pruebas/apoyo/base-falsa.js';
import { leerEntorno } from '../../configuracion/entorno.js';
import { cifrar, descifrar } from '../../infraestructura/cifrado/cifrar-campo.js';
import { cambiarClave } from './cambiar-clave.js';

vi.mock('../../infraestructura/prisma/prisma.service.js', () => ({ PrismaService: BaseFalsa }));

const CLAVE_1 = `1:${'a'.repeat(64)}`;
const VARIABLES = {
  DIRECCION: '127.0.0.1',
  PUERTO: '3000',
  BD_CONTRASENA_APP: 'inventada',
  CLAVES_DE_CIFRADO: `${CLAVE_1},2:${'b'.repeat(64)}`,
  PIMIENTAS: CLAVE_1,
  CORREO_SALIENTE: 'smtp://127.0.0.1:1025',
  CORREO_REMITENTE: 'oficina@ejemplo.test',
  CORREO_DE_CONTACTO: 'ayuda@ejemplo.test',
  NOMBRE_DE_CONTACTO: 'Leo',
  ORIGEN_PUBLICO: 'https://oficina.test',
  PROXIES_DE_CONFIANZA: '10.0.0.1',
};
const llavero = leerEntorno(VARIABLES).CLAVES_DE_CIFRADO;
const antiguo = leerEntorno({ ...VARIABLES, CLAVES_DE_CIFRADO: CLAVE_1 }).CLAVES_DE_CIFRADO;

const LUGAR_EN_USUARIAS = {
  tabla: 'usuarias',
  campo: 'totp_cifrado',
  registroId: 'vera',
  usuariaId: 'vera',
};
const LUGAR_EN_PENDIENTES = {
  ...LUGAR_EN_USUARIAS,
  tabla: 'accesos_pendientes',
  registroId: 'paso',
};

beforeEach(() => {
  usuarias.filas = [
    { id: 'vera', usuariaId: 'vera', totpCifrado: cifrar('activo', LUGAR_EN_USUARIAS, antiguo) },
  ];
  accesosPendientes.filas = [
    {
      id: 'paso',
      usuariaId: 'vera',
      totpCifrado: cifrar('en espera', LUGAR_EN_PENDIENTES, antiguo),
    },
  ];
});

it('el comando cambia el segundo factor activo y el que está a medio cambiar', async () => {
  const { mensaje, haIdoBien } = await cambiarClave(VARIABLES);

  expect(mensaje).toContain('con la clave 2: 2.');
  expect(haIdoBien).toBe(true);
  const [usuaria] = usuarias.filas;
  const [pendiente] = accesosPendientes.filas;
  expect(usuaria && descifrar(usuaria.totpCifrado, LUGAR_EN_USUARIAS, llavero)).toBe('activo');
  expect(pendiente && descifrar(pendiente.totpCifrado, LUGAR_EN_PENDIENTES, llavero)).toBe(
    'en espera',
  );
});
