import { beforeEach, expect, it, vi } from 'vitest';

import { Reloj } from '../../comun/fechas/reloj.js';
import { SitiosService } from '../../infraestructura/sitios/sitios.service.js';
import { MAXIMO_DE_SITIOS, SitiosDeLosFallosService } from './sitios-de-los-fallos.service.js';

const VERA = 'vera';
const HORA = 60 * 60 * 1000;
const CIUDADES: Record<string, string> = {
  '203.0.113.1': 'Oviedo',
  '203.0.113.2': 'Oviedo',
  '203.0.113.3': 'Gijón',
};

let ahora: Date;
let reloj: Reloj;
let fallos: SitiosDeLosFallosService;

beforeEach(() => {
  ahora = new Date('2026-12-01T10:00:00Z');
  const sitios = new SitiosService();
  vi.spyOn(sitios, 'localizar').mockImplementation((ip) => {
    const ciudad = CIUDADES[ip];
    return ciudad ? { ciudad, region: 'Asturias', pais: 'ES' } : undefined;
  });
  reloj = new Reloj();
  vi.spyOn(reloj, 'ahora').mockImplementation(() => ahora);
  fallos = new SitiosDeLosFallosService(sitios, reloj);
});

const pasar = (ms: number) => {
  ahora = new Date(ahora.getTime() + ms);
};

it('cuenta los sitios distintos, no las conexiones, y calla los que no conoce', () => {
  expect(fallos.contar(VERA, 'varios_fallos')).toBe(0);
  for (const ip of [...Object.keys(CIUDADES), '203.0.113.99']) {
    fallos.apuntar(VERA, 'varios_fallos', ip);
  }

  expect(fallos.contar(VERA, 'varios_fallos')).toBe(2);
  expect(fallos.contar('otra', 'varios_fallos')).toBe(0);
  expect(fallos.contar(VERA, 'contrasena_conocida')).toBe(0);
});

it.each([
  ['varios_fallos', 24 * HORA],
  ['contrasena_conocida', HORA],
] as const)('en %s deja de contar los de hace %i ms', (aviso, duracion) => {
  fallos.apuntar(VERA, aviso, '203.0.113.1');
  pasar(duracion - 1);
  expect(fallos.contar(VERA, aviso)).toBe(1);

  pasar(1);
  expect(fallos.contar(VERA, aviso)).toBe(0);
});

it('al entrar bien, empieza de cero', () => {
  fallos.apuntar(VERA, 'varios_fallos', '203.0.113.1');
  fallos.olvidar(VERA);

  expect(fallos.contar(VERA, 'varios_fallos')).toBe(0);
});

it('no guarda más sitios del tope: salen los más antiguos', () => {
  const sitios = new SitiosService();
  vi.spyOn(sitios, 'localizar').mockImplementation((ip) => ({
    ciudad: ip,
    region: 'Asturias',
    pais: 'ES',
  }));
  const llenos = new SitiosDeLosFallosService(sitios, reloj);
  llenos.apuntar('otra', 'varios_fallos', 'la primera');
  for (let i = 0; i < MAXIMO_DE_SITIOS + 50; i += 1) {
    llenos.apuntar(VERA, 'varios_fallos', `ciudad ${i}`);
  }

  expect(llenos.contar(VERA, 'varios_fallos')).toBe(MAXIMO_DE_SITIOS);
  expect(llenos.contar('otra', 'varios_fallos')).toBe(0);
});

it('repetir un sitio alarga lo que cuenta, sin ocupar más', () => {
  fallos.apuntar(VERA, 'contrasena_conocida', '203.0.113.1');
  pasar(HORA - 1);
  fallos.apuntar(VERA, 'contrasena_conocida', '203.0.113.1');
  pasar(HORA - 1);

  expect(fallos.contar(VERA, 'contrasena_conocida')).toBe(1);
});
