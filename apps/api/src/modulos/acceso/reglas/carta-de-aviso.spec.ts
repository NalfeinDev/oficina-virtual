import { expect, it } from 'vitest';

import { escribirAviso, escribirCartaDeRecuperar } from './carta-de-aviso.js';

const CUANDO = new Date('2026-12-31T23:30:00Z');
const IPHONE = 'Mozilla/5.0 (iPhone) Version/19.0 Safari/604.1';

it.each([
  'dispositivo_nuevo',
  'varios_fallos',
  'contrasena_conocida',
  'cuenta_lista',
  'contrasena_cambiada',
  'segundo_factor_cambiado',
  'codigos_de_recuperacion_nuevos',
  'codigo_de_recuperacion_usado',
] as const)('%s dice qué ha pasado, cuándo y qué hacer si no ha sido ella, sin enlaces', (tipo) => {
  const { asunto, texto, html } = escribirAviso(tipo, { cuando: CUANDO });

  expect(asunto).not.toBe('');
  expect(texto).toMatch(/^Hola:\n\n.+/);
  expect(texto).toContain('Cuándo: viernes, 1 de enero de 2027, 0:30 (hora de Madrid)');
  expect(texto).toContain('¿No has sido tú? ');
  expect(texto).not.toMatch(/https?:|<|Desde:/);
  expect(html).not.toMatch(/https?:|href|<a|Desde:/);
});

it('el horario de verano también se tiene en cuenta', () => {
  const { texto } = escribirAviso('varios_fallos', { cuando: new Date('2026-07-01T10:00:00Z') });

  expect(texto).toContain('1 de julio de 2026, 12:00');
});

it.each([
  [IPHONE, 'Desde: Safari en iPhone'],
  ['', 'Desde: Dispositivo desconocido'],
  ['<b>hola</b>\r\nBcc: leo@ejemplo.test', 'Desde: Dispositivo desconocido'],
])('del navegador «%s» solo sale un nombre conocido', (navegador, linea) => {
  const { texto, html } = escribirAviso('dispositivo_nuevo', { cuando: CUANDO, navegador });

  expect(texto.split('\n')).toContain(linea);
  expect(texto + html).not.toMatch(/Bcc|<b>/);
});

it('la carta de recuperar es la única con enlace, y dice cuánto vale', () => {
  const enlace = 'https://oficina.test/restablecer#secreto';
  const { texto, html } = escribirCartaDeRecuperar(enlace, CUANDO);

  expect(texto.split('\n')).toContain(enlace);
  expect(html).toContain(`href="${enlace}"`);
  for (const version of [texto, html]) {
    expect(version).toContain('El enlace dura 15 minutos y vale una sola vez.');
  }
  expect(texto).toContain('Cuándo: viernes, 1 de enero de 2027, 0:30 (hora de Madrid)');
  expect(texto).toContain('¿No has sido tú? No tienes que hacer nada');
});
