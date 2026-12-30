import { expect, it } from 'vitest';
import { z } from 'zod';

import { agruparPorCampo } from './agrupar-por-campo.js';

const esquema = z.strictObject({
  titulo: z.string('Escribe un título.').min(3, 'Muy corto.').regex(/^\d/, 'Sin número.'),
  etiquetas: z.array(z.string('No es un texto.')).optional(),
});

function agrupar(valor: unknown) {
  return agruparPorCampo(esquema.safeParse(valor).error?.issues ?? []);
}

it('junta los avisos de cada campo, también dentro de una lista', () => {
  expect(agrupar({ titulo: 'ab', etiquetas: ['bien', 7] })).toEqual({
    titulo: ['Muy corto.', 'Sin número.'],
    'etiquetas.1': ['No es un texto.'],
  });
});

it('lo que no es de un campo concreto va en general', () => {
  expect(Object.keys(agrupar({ titulo: '123', usuariaId: 'otra' }))).toEqual(['general']);
});

it('entiende los tramos escritos como objeto y los problemas sin ruta', () => {
  expect(
    agruparPorCampo([{ message: 'uno', path: [{ key: 'titulo' }] }, { message: 'dos' }]),
  ).toEqual({ titulo: ['uno'], general: ['dos'] });
});
