import { beforeEach, expect, it } from 'vitest';

import { anadirClave, crearLlavero } from '../../../pruebas/apoyo/llavero.js';
import {
  cifrar,
  type DatoCifrado,
  descifrar,
  leerVersionDeLaClave,
} from '../../infraestructura/cifrado/cifrar-campo.js';
import type { ColumnaCifrada, FilaCifrada } from './columnas-cifradas.js';
import { recifrar } from './recifrar.js';

const COLUMNA = { tabla: 'usuarias', campo: 'totp_cifrado' };
const antiguo = crearLlavero(1);
const nuevo = anadirClave(antiguo, 2);
const NINGUNO = { alDia: 0, cambiados: 0, pendientes: 0, ilegibles: 0 };

let filas: (FilaCifrada & { dato: DatoCifrado })[];

const lugarDe = (id: string) => ({ ...COLUMNA, registroId: id, usuariaId: 'vera' });
const leer = (llavero = nuevo) =>
  filas.map(({ id, dato }) => descifrar(dato, lugarDe(id), llavero));

function crearColumna(cambios: Partial<ColumnaCifrada> = {}): ColumnaCifrada {
  return {
    ...COLUMNA,
    leerLote: async (despuesDe = '') =>
      filas
        .filter(({ id }) => id > despuesDe)
        .slice(0, 2)
        .map((fila) => ({ ...fila })),
    sustituir: async (id, anterior, dato) => {
      const fila = filas.find((candidata) => candidata.id === id && candidata.dato === anterior);
      if (!fila) return { count: 0 };
      fila.dato = dato;
      return { count: 1 };
    },
    ...cambios,
  };
}

beforeEach(() => {
  filas = ['a', 'b', 'c', 'd', 'e'].map((id) => ({
    id,
    usuariaId: 'vera',
    dato: cifrar(`secreto de ${id}`, lugarDe(id), antiguo),
  }));
});

it('cambia todos los datos, también en varios lotes, y se siguen leyendo', async () => {
  const antes = leer();

  expect(await recifrar([crearColumna()], nuevo)).toEqual({ ...NINGUNO, cambiados: 5 });
  expect(leer()).toEqual(antes);
  expect(filas.map(({ dato }) => leerVersionDeLaClave(dato))).toEqual([2, 2, 2, 2, 2]);
});

it('repetirlo no toca nada', async () => {
  await recifrar([crearColumna()], nuevo);
  const datos = filas.map(({ dato }) => dato);

  expect(await recifrar([crearColumna()], nuevo)).toEqual({ ...NINGUNO, alDia: 5 });
  expect(filas.map(({ dato }) => dato)).toEqual(datos);
});

it('cortado a medias, sigue donde estaba', async () => {
  const { sustituir } = crearColumna();
  const seCorta = crearColumna({
    sustituir: async (id, ...datos) => {
      if (id === 'c') throw new Error('sin conexión');
      return sustituir(id, ...datos);
    },
  });

  await expect(recifrar([seCorta], nuevo)).rejects.toThrow('sin conexión');
  expect(await recifrar([crearColumna()], nuevo)).toEqual({ ...NINGUNO, alDia: 2, cambiados: 3 });
  expect(leer()).toHaveLength(5);
});

it('lo que no se puede leer se cuenta, no se toca y no detiene al resto', async () => {
  const roto = cifrar('de otro sitio', lugarDe('z'), antiguo);
  filas = filas.map((fila) => (fila.id === 'b' ? { ...fila, dato: roto } : fila));

  expect(await recifrar([crearColumna()], nuevo)).toEqual({
    ...NINGUNO,
    cambiados: 4,
    ilegibles: 1,
  });
  expect(filas[1]?.dato).toBe(roto);
});

it('sin datos no hace nada', async () => {
  filas = [];

  expect(await recifrar([crearColumna()], nuevo)).toEqual(NINGUNO);
});
