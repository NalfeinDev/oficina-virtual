import { expect, it } from 'vitest';

import { escribirInvitacion } from './carta-de-invitacion.js';

const DIRECCION = 'https://oficina.test/alta#secreto';

it('la firma Kiro, saluda por su nombre y lleva solo el enlace del alta', () => {
  const carta = escribirInvitacion({ nombre: 'Vera', invita: 'Leo', direccion: DIRECCION });

  expect(carta).toMatchObject({
    deParteDe: 'Kiro',
    asunto: 'Leo te ha preparado una oficina',
    imagenes: ['kiro-asomado', 'kiro-retrato'],
  });
  expect(carta.texto).toContain('¡Hola, Vera! Tu oficina está casi lista');
  expect(carta.texto).toContain('El equipo ya está en sus puestos. Solo falta la jefa.');
  expect(carta.texto.split('\n')).toContain(DIRECCION);
  const enlaces = [...carta.html.matchAll(/href="([^"]*)"/g)].map(([, enlace]) => enlace);
  expect(new Set(enlaces)).toEqual(new Set([DIRECCION]));
  for (const version of [carta.texto, carta.html]) {
    expect(version).toContain('Vale 24 horas y una sola vez.');
    expect(version).toContain('¿No esperabas esto? No hagas nada y el enlace caducará solo.');
  }
});

it('un nombre con formato no se convierte en formato', () => {
  const nombre = '<a href="https://ejemplo.test">Vera</a>';

  expect(escribirInvitacion({ nombre, invita: 'Leo', direccion: DIRECCION }).html).not.toContain(
    nombre,
  );
});
