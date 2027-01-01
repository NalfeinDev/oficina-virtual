import { expect, it } from 'vitest';

import { maquetarCarta } from './maquetar-carta.js';

const ENLACE = 'https://oficina.test/restablecer#secreto';

it('en texto y en HTML dice lo mismo, con saludo y firma', () => {
  const { asunto, texto, html } = maquetarCarta('Un aviso', [
    { tipo: 'parrafo', texto: 'Esto ha pasado.' },
    { tipo: 'destacado', texto: 'Dura 15 minutos.' },
    { tipo: 'datos', lineas: ['Cuándo: hoy', 'Desde: aquí'] },
    { tipo: 'boton', texto: 'Abrir', enlace: ENLACE },
  ]);

  expect(asunto).toBe('Un aviso');
  expect(texto).toBe(
    `Hola:\n\nEsto ha pasado.\n\nDura 15 minutos.\n\nCuándo: hoy\nDesde: aquí\n\n${ENLACE}\n\nUn abrazo,\nClara, desde tu oficina`,
  );
  for (const trozo of [
    'Hola:',
    'Esto ha pasado.',
    '<strong>Dura 15 minutos.</strong>',
    'Cuándo: hoy<br>Desde: aquí',
    '>Abrir</a>',
    'Clara, desde tu oficina',
  ]) {
    expect(html).toContain(trozo);
  }
});

it('el enlace también se puede copiar a mano', () => {
  const { html } = maquetarCarta('Un aviso', [{ tipo: 'boton', texto: 'Abrir', enlace: ENLACE }]);

  expect(html).toContain(`>${ENLACE}</a>`);
});

it('lo que se escribe no puede convertirse en formato', () => {
  const malo = '<img src="x"> & más';
  const { html } = maquetarCarta(malo, [
    { tipo: 'parrafo', texto: malo },
    { tipo: 'datos', lineas: [malo] },
    { tipo: 'boton', texto: malo, enlace: `https://oficina.test/"${malo}` },
  ]);

  expect(html).not.toContain('<img');
  expect(html).not.toContain('/"&lt;');
  expect(html.match(/&lt;img src=&quot;x&quot;&gt; &amp; más/g)).toHaveLength(8);
});

it('se adapta al tema oscuro y al ancho del móvil', () => {
  const { html } = maquetarCarta('Un aviso', []);

  expect(html).toContain('<html lang="es">');
  expect(html).toContain('width=device-width');
  expect(html).toContain('content="light dark"');
  expect(html).toContain('prefers-color-scheme: dark');
});
