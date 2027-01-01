import { expect, it } from 'vitest';

import { escribirAviso, escribirCartaDeRecuperar } from './carta-de-aviso.js';

const CUANDO = new Date('2026-12-31T23:30:00Z');
const FECHA = 'Cuándo: viernes, 1 de enero de 2027, 0:30 (hora de Madrid)';
const IPHONE = 'Mozilla/5.0 (iPhone) Version/19.0 Safari/604.1';
const OFICINA = 'https://oficina.test';
const CONTACTO = 'Leo: ayuda@ejemplo.test';
const DETALLES = { cuando: CUANDO, oficina: OFICINA, contacto: CONTACTO, quedanCodigos: 7 };
const SITIO = { ciudad: 'Oviedo', region: 'Asturias', pais: 'ES' };

const AVISOS_DE_SEGURIDAD = [
  'dispositivo_nuevo',
  'varios_fallos',
  'siguen_los_fallos',
  'contrasena_conocida',
  'contrasena_cambiada',
  'segundo_factor_cambiado',
  'codigos_de_recuperacion_nuevos',
  'codigo_de_recuperacion_usado',
] as const;

it.each(AVISOS_DE_SEGURIDAD)(
  '%s lo firma Vera: dice cuándo y qué hacer si no ha sido ella, sin enlaces',
  (tipo) => {
    const { deParteDe, texto, html } = escribirAviso(tipo, DETALLES);

    expect(deParteDe).toBe('Vera');
    expect(texto.split('\n')).toContain(FECHA);
    expect(texto).toContain('¿No has sido tú? ');
    expect(texto).not.toMatch(/https?:|<|Desde:/);
    expect(html).not.toMatch(/https?:|href|<a|Desde:/);
  },
);

it.each([...AVISOS_DE_SEGURIDAD, 'cuenta_lista', 'cuenta_rehecha'] as const)(
  '%s no usa tecnicismos ni repite el saludo de antes',
  (tipo) => {
    const { asunto, texto } = escribirAviso(tipo, DETALLES);

    expect(asunto + texto).not.toMatch(/segundo factor|Hola:/);
  },
);

it('la bienvenida la firma Kiro: lleva a la entrada sin ningún secreto y dice a quién escribir', () => {
  const carta = escribirAviso('cuenta_lista', DETALLES);

  expect(carta.deParteDe).toBe('Kiro');
  expect(carta.imagenes).toEqual(['kiro-puerta', 'kiro-retrato']);
  expect(carta.texto.split('\n')).toContain(`${OFICINA}/entrar`);
  const enlaces = [...carta.html.matchAll(/href="([^"]*)"/g)].map(([, enlace]) => enlace);
  expect(new Set(enlaces)).toEqual(new Set([`${OFICINA}/entrar`]));
  for (const version of [carta.texto, carta.html]) expect(version).toContain(CONTACTO);
});

it('al rehacer el alta, Kiro explica que lo de antes ya no vale, sin enlaces', () => {
  const { deParteDe, texto, html } = escribirAviso('cuenta_rehecha', DETALLES);

  expect(deParteDe).toBe('Kiro');
  expect(texto).toContain('Lo de antes ya no vale');
  expect(texto).toContain(`¿No has sido tú? Escríbele cuanto antes a ${CONTACTO}`);
  expect(texto + html).not.toMatch(/https?:|href|<a/);
});

it.each(AVISOS_DE_SEGURIDAD)(
  '%s dice juntos cuándo, desde y dónde, que es aproximado y de quién son los datos',
  (tipo) => {
    const conSitio = { ...DETALLES, navegador: IPHONE, sitio: SITIO };
    const { texto, html } = escribirAviso(tipo, conSitio);
    const donde = 'Dónde: cerca de Oviedo, Asturias (aproximado)';

    expect(texto).toContain(`\n\n${FECHA}\nDesde: Safari en iPhone\n${donde}\n`);
    expect(html).toContain(`${FECHA}<br>Desde: Safari en iPhone<br>${donde}<p`);
    expect(texto.indexOf(donde)).toBeLessThan(texto.indexOf('¿No has sido tú?'));
    for (const version of [texto, html]) {
      expect(version).toContain(
        'puede fallar, sobre todo con los datos del móvil. Datos de DB-IP.com',
      );
    }
    expect(html).not.toContain('href');
    expect(escribirAviso(tipo, DETALLES).texto).not.toMatch(/Dónde|DB-IP/);
  },
);

it('el horario de verano también se tiene en cuenta', () => {
  const cuando = new Date('2026-07-01T10:00:00Z');

  expect(escribirAviso('varios_fallos', { ...DETALLES, cuando }).texto).toContain(
    '1 de julio de 2026, 12:00',
  );
});

it.each([
  [IPHONE, 'Desde: Safari en iPhone'],
  ['', 'Desde: Dispositivo desconocido'],
  ['<b>hola</b>\r\nBcc: leo@ejemplo.test', 'Desde: Dispositivo desconocido'],
])('del navegador «%s» solo sale un nombre conocido', (navegador, linea) => {
  for (const tipo of ['dispositivo_nuevo', 'contrasena_conocida'] as const) {
    const { texto, html } = escribirAviso(tipo, { ...DETALLES, navegador });

    expect(texto.split('\n')).toContain(linea);
    expect(html).toContain(linea);
    expect(texto + html).not.toMatch(/Bcc|<b>/);
  }
});

it('la de recuperar la firma Clara, lleva solo su enlace y dice cuánto vale', () => {
  const enlace = 'https://oficina.test/restablecer#secreto';
  const { deParteDe, imagenes, texto, html } = escribirCartaDeRecuperar(enlace, CUANDO);

  expect(deParteDe).toBe('Clara');
  expect(imagenes).toEqual(['clara-avion', 'clara-retrato']);
  expect(texto.split('\n')).toContain(enlace);
  expect(new Set([...html.matchAll(/href="([^"]*)"/g)].map(([, destino]) => destino))).toEqual(
    new Set([enlace]),
  );
  for (const version of [texto, html]) {
    expect(version).toContain('Dura 15 minutos y vale una sola vez.');
    expect(version).toContain(FECHA);
    expect(version).toContain('¿No lo has pedido tú? No tienes que hacer nada');
  }
});

it.each([
  [1, 'Ha habido un intento fallido desde el último aviso'],
  [96, 'Ha habido 96 intentos fallidos desde el último aviso'],
])('el resumen cuenta cuántos intentos ha habido: %i', (cuantosFallos, frase) => {
  expect(escribirAviso('siguen_los_fallos', { ...DETALLES, cuantosFallos }).texto).toContain(frase);
});

it('si los fallos vienen de varios sitios, dice cuántos y el último', () => {
  const detalles = { ...DETALLES, sitio: SITIO, cuantosSitios: 3 };

  for (const tipo of ['varios_fallos', 'contrasena_conocida'] as const) {
    expect(escribirAviso(tipo, detalles).texto.split('\n')).toContain(
      'Dónde: desde 3 sitios, el último cerca de Oviedo, Asturias (aproximado)',
    );
  }
});

it.each([
  [7, 'Te quedan 7.'],
  [4, 'Te quedan 4.'],
  [3, 'Te quedan solo 3: crea otros en Configuración.'],
  [1, 'Te queda solo 1: crea otros en Configuración.'],
  [0, 'Era el último: crea otros en Configuración.'],
])('al usar un código y quedar %i, lo cuenta', (quedanCodigos, frase) => {
  const { texto } = escribirAviso('codigo_de_recuperacion_usado', { ...DETALLES, quedanCodigos });

  expect(texto).toContain(`en lugar del código del móvil. ${frase}\n`);
});

it.each(['cuenta_lista', 'cuenta_rehecha'] as const)('%s no dice el sitio', (tipo) => {
  expect(escribirAviso(tipo, { ...DETALLES, sitio: SITIO }).texto).not.toContain('Dónde');
});
