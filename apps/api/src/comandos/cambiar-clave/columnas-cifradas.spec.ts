import { beforeEach, expect, it, vi } from 'vitest';

import {
  accesosPendientes,
  BaseFalsa,
  palabrasAprendidas,
  tareas,
  usuarias,
} from '../../../pruebas/apoyo/base-falsa.js';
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

const CIFRADOS = [
  { enLaBase: usuarias, tabla: 'usuarias', campo: 'totp_cifrado', clave: 'totpCifrado' },
  {
    enLaBase: accesosPendientes,
    tabla: 'accesos_pendientes',
    campo: 'totp_cifrado',
    clave: 'totpCifrado',
  },
  { enLaBase: tareas, tabla: 'tareas', campo: 'texto_cifrado', clave: 'textoCifrado' },
  { enLaBase: tareas, tabla: 'tareas', campo: 'descripcion_cifrada', clave: 'descripcionCifrada' },
  {
    enLaBase: palabrasAprendidas,
    tabla: 'palabras_aprendidas',
    campo: 'palabras_cifradas',
    clave: 'palabrasCifradas',
  },
];
const verLugar = ({ tabla, campo }: (typeof CIFRADOS)[number]) => ({
  tabla,
  campo,
  registroId: 'vera',
  usuariaId: 'vera',
});

beforeEach(() => {
  for (const { enLaBase } of CIFRADOS) enLaBase.filas = [{ id: 'vera', usuariaId: 'vera' }];
  for (const cifrado of CIFRADOS) {
    const [fila] = cifrado.enLaBase.filas;
    Object.assign(fila ?? {}, {
      [cifrado.clave]: cifrar(cifrado.campo, verLugar(cifrado), antiguo),
    });
  }
});

it('el comando cambia todo lo que va cifrado, cada cosa en su sitio', async () => {
  const { mensaje, haIdoBien } = await cambiarClave(VARIABLES);

  expect(mensaje).toContain(`con la clave 2: ${CIFRADOS.length}.`);
  expect(haIdoBien).toBe(true);
  for (const cifrado of CIFRADOS) {
    const dato = cifrado.enLaBase.filas[0]?.[cifrado.clave];
    if (!(dato instanceof Uint8Array)) throw new Error(`Falta ${cifrado.campo}`);
    expect(descifrar(dato, verLugar(cifrado), llavero)).toBe(cifrado.campo);
  }
});
