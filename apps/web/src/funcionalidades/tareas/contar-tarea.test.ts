import { describe, expect, it } from 'vitest';

import { crear } from '../../pruebas/tareas-de-prueba';
import { nombrarEnUnaFrase, preguntarPorElChoque } from './contar-tarea';

describe('dentro de una frase', () => {
  it.each([
    ['Regar las plantas', 'regar las plantas'],
    ['Pluto al veterinario', 'Pluto al veterinario'],
    ['ITV del coche', 'ITV del coche'],
  ])('«%s» se escribe «%s»', (texto, enLaFrase) => {
    expect(nombrarEnUnaFrase(crear(texto), 'coordinacion')).toBe(enLaFrase);
  });

  it('lo discreto, sin detalle, con hora o sin ella', () => {
    const dentista = crear('Dentista', { departamento: 'salud' });
    expect(nombrarEnUnaFrase(dentista, 'coordinacion')).toBe('algo con Emma');
    expect(nombrarEnUnaFrase({ ...dentista, hora: '17:00' }, 'coordinacion')).toBe(
      'la cita con Emma',
    );
    expect(nombrarEnUnaFrase(dentista, 'salud')).toBe('dentista');
  });
});

it('pregunta por el choque, con otra hora si la hay', () => {
  const regar = crear('Regar', { hora: '13:00' });
  expect(preguntarPorElChoque(regar, '14:00')).toBe(
    'A las 13:00 tienes «Regar». ¿Mejor a las 14:00?',
  );
  expect(preguntarPorElChoque({ ...regar, departamento: 'salud' }, undefined)).toBe(
    'A las 13:00 tienes una cita.',
  );
});
