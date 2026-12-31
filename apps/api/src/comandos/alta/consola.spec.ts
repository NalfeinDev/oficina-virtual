import { PassThrough } from 'node:stream';

import { expect, it } from 'vitest';

import { Consola } from './consola.js';

function abrir(isTTY?: boolean) {
  const entrada = new PassThrough();
  const salida = Object.assign(new PassThrough(), isTTY === undefined ? {} : { isTTY });
  const escrito: string[] = [];
  salida.on('data', (trozo) => escrito.push(String(trozo)));
  return { consola: new Consola(entrada, salida), entrada, escrito };
}

it('pregunta y devuelve lo escrito', async () => {
  const { consola, entrada, escrito } = abrir(true);
  const respuesta = consola.preguntar('Correo: ');
  entrada.write('vera@ejemplo.test\n');

  expect(await respuesta).toBe('vera@ejemplo.test');
  expect(escrito.join('')).toContain('Correo: ');
  consola.cerrar();
});

it('lo que se enseña una vez va en una pantalla aparte, que desaparece al pulsar Intro', async () => {
  const { consola, entrada, escrito } = abrir(true);
  const visto = consola.ensenarUnaVez('el enlace', 'Pulsa Intro');
  entrada.write('\n');
  await visto;

  const todo = escrito.join('');
  expect(todo.indexOf('\u001B[?1049h')).toBeLessThan(todo.indexOf('el enlace'));
  expect(todo.endsWith('\u001B[?1049l')).toBe(true);
  consola.cerrar();
});

it('si se cierra a medias, la pregunta se cancela y la pantalla vuelve', async () => {
  const { consola, escrito } = abrir(true);
  const visto = consola.ensenarUnaVez('el enlace', 'Pulsa Intro');
  consola.cerrar();

  await expect(visto).rejects.toMatchObject({ name: 'AbortError' });
  expect(escrito.join('').endsWith('\u001B[?1049l')).toBe(true);
});

it('distingue una terminal de un archivo', () => {
  expect(abrir(true).consola.esUnaTerminal).toBe(true);
  expect(abrir().consola.esUnaTerminal).toBe(false);
});
