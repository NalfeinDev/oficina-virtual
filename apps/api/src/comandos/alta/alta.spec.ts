import { beforeEach, expect, it, vi } from 'vitest';

import { BaseEnMemoria } from '../../../pruebas/apoyo/base-en-memoria.js';
import { darDeAlta } from './alta.js';

let base: BaseEnMemoria;

function PrismaFalso() {
  return base;
}

vi.mock('../../infraestructura/prisma/prisma.service.js', () => ({ PrismaService: PrismaFalso }));

const VARIABLES = {
  DIRECCION: '127.0.0.1',
  PUERTO: '3000',
  BD_CONTRASENA_APP: 'inventada',
  CLAVES_DE_CIFRADO: `1:${'a'.repeat(64)}`,
  PIMIENTAS: `1:${'b'.repeat(64)}`,
  CORREO_SALIENTE: 'smtp://127.0.0.1:1025',
  CORREO_REMITENTE: 'oficina@ejemplo.test',
  CORREO_DE_CONTACTO: 'ayuda@ejemplo.test',
  ORIGEN_PUBLICO: 'https://oficina.test',
  PROXIES_DE_CONFIANZA: '10.0.0.1',
};
const ENLACE = /https:\/\/oficina\.test\/alta#[\w-]{43}/;

class ConsolaDePrueba {
  readonly dicho: string[] = [];
  readonly ensenado: string[] = [];
  readonly #respuestas: string[];
  readonly esUnaTerminal: boolean;

  constructor(respuestas: string[], esUnaTerminal = true) {
    this.#respuestas = respuestas;
    this.esUnaTerminal = esUnaTerminal;
  }

  async preguntar(): Promise<string> {
    const respuesta = this.#respuestas.shift();
    if (respuesta === undefined) throw new DOMException('Cerrada', 'AbortError');
    return respuesta;
  }

  decir(texto: string): void {
    this.dicho.push(texto);
  }

  async ensenarUnaVez(texto: string): Promise<void> {
    this.ensenado.push(texto);
  }
}

beforeEach(() => {
  base = new BaseEnMemoria();
});

async function ejecutar(respuestas: string[], variables = VARIABLES, esUnaTerminal = true) {
  const consola = new ConsolaDePrueba(respuestas, esUnaTerminal);
  const haIdoBien = await darDeAlta(variables, consola);
  return { haIdoBien, dicho: consola.dicho.join('\n'), ensenado: consola.ensenado };
}

it('crea la cuenta y enseña el enlace una sola vez, fuera de lo que se queda en pantalla', async () => {
  const { haIdoBien, dicho, ensenado } = await ejecutar(['Vera@Ejemplo.test ', 'Vera']);

  expect(haIdoBien).toBe(true);
  expect(ensenado).toEqual([expect.stringMatching(ENLACE)]);
  expect(dicho).not.toMatch(ENLACE);
  expect(base.usuaria.filas).toMatchObject([{ correo: 'vera@ejemplo.test', nombre: 'Vera' }]);
  expect(base.enlaceUnUso.filas).toHaveLength(1);
});

it('vuelve a preguntar si el correo o el nombre están vacíos o mal escritos', async () => {
  const { haIdoBien, dicho } = await ejecutar(['', 'vera', 'vera@ejemplo.test', ' ', 'Vera']);

  expect(haIdoBien).toBe(true);
  expect(dicho).toContain('Escribe tu correo.');
  expect(dicho).toContain('no parece completo');
  expect(dicho).toContain('Escribe un nombre.');
});

it('sin una terminal no hace nada: el enlace acabaría guardado', async () => {
  const { haIdoBien, dicho } = await ejecutar(['vera@ejemplo.test', 'Vera'], VARIABLES, false);

  expect(haIdoBien).toBe(false);
  expect(dicho).toContain('en una terminal');
  expect(base.usuaria.filas).toEqual([]);
});

it('con un alta sin terminar, pide confirmar, corrige los datos y anula el enlace anterior', async () => {
  await ejecutar(['vrea@ejemplo.test', 'Vera']);
  const anterior = base.enlaceUnUso.filas[0]?.['identificadorHash'];

  expect((await ejecutar(['vera@ejemplo.test', 'Vera', 'no'])).haIdoBien).toBe(false);
  expect((await ejecutar(['vera@ejemplo.test', 'Vera', 'SÍ'])).haIdoBien).toBe(true);

  expect(base.usuaria.filas).toMatchObject([{ correo: 'vera@ejemplo.test' }]);
  expect(base.enlaceUnUso.filas).toHaveLength(1);
  expect(base.enlaceUnUso.filas[0]?.['identificadorHash']).not.toBe(anterior);
});

it('con la cuenta activa se puede rehacer, pero no cambiar de correo ni crear otra', async () => {
  await base.usuaria.create({
    data: { correo: 'vera@ejemplo.test', nombre: 'Vera', totpActivadoEn: new Date() },
  });

  const otra = await ejecutar(['leo@ejemplo.test', 'Leo', 'sí']);
  expect(otra.haIdoBien).toBe(false);
  expect(otra.dicho).toContain('solo puede haber una');
  expect((await ejecutar(['vera@ejemplo.test', 'Otro nombre', 'si'])).haIdoBien).toBe(true);
  expect(base.usuaria.filas).toMatchObject([{ correo: 'vera@ejemplo.test', nombre: 'Vera' }]);
});

it('si la cuenta cambia mientras se confirma, no crea nada', async () => {
  vi.spyOn(base.usuaria, 'findFirst')
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ id: 'otra' });

  expect((await ejecutar(['vera@ejemplo.test', 'Vera'])).haIdoBien).toBe(false);
  expect(base.enlaceUnUso.filas).toEqual([]);
});

it.each([
  ['falta una variable', { ...VARIABLES, PIMIENTAS: '' }, 'Falta PIMIENTAS.'],
  ['se cancela', VARIABLES, 'Cancelado.'],
])('si %s, lo dice', async (_caso, variables, mensaje) => {
  const { haIdoBien, dicho } = await ejecutar([], variables);

  expect(haIdoBien).toBe(false);
  expect(dicho).toContain(mensaje);
});

it('sin base de datos lo explica sin enseñar detalles', async () => {
  vi.spyOn(base.usuaria, 'findFirst').mockRejectedValue(new Error('vera@ejemplo.test no conecta'));

  const { haIdoBien, dicho } = await ejecutar(['vera@ejemplo.test', 'Vera']);

  expect(haIdoBien).toBe(false);
  expect(dicho).toContain('¿Está en marcha la base de datos?');
  expect(dicho).not.toContain('vera@ejemplo.test');
});
