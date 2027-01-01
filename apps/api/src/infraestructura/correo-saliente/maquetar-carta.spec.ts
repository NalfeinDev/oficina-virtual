import { expect, it } from 'vitest';

import type { ContenidoDeLaCarta } from './contenido-de-la-carta.js';
import { FIRMANTES } from './firmantes.js';
import { adjuntarImagen } from './imagenes.js';
import { maquetarCarta } from './maquetar-carta.js';

const ENLACE = 'https://oficina.test/restablecer#secreto';
const KB = 1024;
const CARTA: ContenidoDeLaCarta = {
  asunto: 'Un aviso',
  firma: 'vera',
  dibujo: 'vera-llave',
  titulo: 'Cerradura nueva',
  bloques: [
    { tipo: 'frase', texto: 'Esto ha pasado.' },
    { tipo: 'boton', texto: 'Abrir', enlace: ENLACE, nota: 'Dura 15 minutos.' },
    { tipo: 'recuadro', lineas: ['Cuándo: hoy', 'Desde: aquí'] },
    { tipo: 'siNoHasSidoTu', texto: 'Avisa.' },
  ],
  despedida: 'Todo bien cerrado,',
  pie: ['Una línea al final'],
};

it('en texto dice lo mismo que en HTML, con la firma en tres líneas', () => {
  const { deParteDe, asunto, texto, html } = maquetarCarta(CARTA);

  expect([deParteDe, asunto]).toEqual(['Vera', 'Un aviso']);
  expect(texto).toBe(
    [
      'Cerradura nueva',
      'Esto ha pasado.',
      `Abrir:\n${ENLACE}\nDura 15 minutos.`,
      'Cuándo: hoy\nDesde: aquí',
      '¿No has sido tú? Avisa.',
      'Todo bien cerrado,\nVera\nResponsable de agenda, hogar y llaves\nOficina virtual',
      'Una línea al final',
    ].join('\n\n'),
  );
  for (const trozo of [
    '>Cerradura nueva</h1>',
    'Esto&nbsp;ha&nbsp;pasado.',
    '>Abrir</a>',
    'Dura 15 minutos.',
    'Cuándo: hoy<br>Desde: aquí',
    '<strong>¿No has sido tú?</strong><br>Avisa.',
    'Todo bien cerrado,',
    'Una línea al final',
  ]) {
    expect(html).toContain(trozo);
  }
});

it('el enlace también se puede copiar a mano, y sin botón ni pie no queda nada al final', () => {
  expect(maquetarCarta(CARTA).html).toContain(`>${ENLACE}</a>`);

  const { texto, html } = maquetarCarta({ ...CARTA, bloques: [], pie: [] });
  expect(texto.endsWith('Oficina virtual')).toBe(true);
  expect(html).not.toContain('class="pie');
});

it('lo que se escribe no puede convertirse en formato', () => {
  const malo = '<img src="x"> & más';
  const html = maquetarCarta({
    asunto: malo,
    firma: 'clara',
    titulo: malo,
    bloques: [
      { tipo: 'frase', texto: malo },
      { tipo: 'recuadro', lineas: [malo] },
      { tipo: 'siNoHasSidoTu', texto: malo },
      { tipo: 'boton', texto: malo, enlace: `https://oficina.test/"${malo}`, nota: malo },
    ],
    despedida: malo,
    pie: [malo],
  }).html.replaceAll('&nbsp;', ' ');

  expect(html).not.toContain('<img src="x"');
  expect(html).not.toContain('/"&lt;');
  expect(html.match(/&lt;img src=&quot;x&quot;&gt; &amp; más/g)).toHaveLength(12);
});

it('la última línea de la frase no se queda con menos de tres palabras', () => {
  const texto = 'Todo está listo y la puerta, abierta';
  const { html } = maquetarCarta({ ...CARTA, bloques: [{ tipo: 'frase', texto }] });

  expect(html).toContain('>Todo está listo y la&nbsp;puerta,&nbsp;abierta</p>');
});

it('se adapta al tema oscuro, al ancho del móvil y no carga nada de internet', () => {
  const { html } = maquetarCarta({ ...CARTA, bloques: [] });

  expect(html).toContain('<html lang="es">');
  expect(html).toContain('width=device-width');
  expect(html).toContain('max-width:600px');
  expect(html).toContain('prefers-color-scheme: dark');
  expect(html).not.toMatch(/https?:|url\(/);
});

it.each([
  'kiro',
  'emma',
  'ada',
  'clara',
  'hugo',
  'vera',
  'leo',
  'nora',
  'milo',
  'ignacio',
] as const)('%s firma con su retrato y su puesto', (firma) => {
  const { html, imagenes } = maquetarCarta({ ...CARTA, firma });

  expect(imagenes).toEqual(['vera-llave', `${firma}-retrato`]);
  for (const imagen of imagenes) {
    const { cid, content } = adjuntarImagen(imagen);
    expect(html).toContain(`src="cid:${cid}"`);
    expect(content?.subarray(1, 4).toString()).toBe('PNG');
    expect(content?.length).toBeLessThan(80 * KB);
  }
  expect(html).toContain(FIRMANTES[firma].puesto);
});
