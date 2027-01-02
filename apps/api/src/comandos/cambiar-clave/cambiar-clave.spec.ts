import { expect, it } from 'vitest';

import { cambiarClave, redactarResultado } from './cambiar-clave.js';

const CLAVE = 'a'.repeat(64);

it('si falta la clave lo dice, y no enseña ningún valor', async () => {
  const { mensaje, haIdoBien } = await cambiarClave({ CLAVES_DE_CIFRADO: CLAVE });

  expect(haIdoBien).toBe(false);
  expect(mensaje).toContain('CLAVES_DE_CIFRADO no es válida.');
  expect(mensaje).not.toContain(CLAVE);
});

it('sin base de datos lo explica y dice que se puede repetir', async () => {
  const { mensaje, haIdoBien } = await cambiarClave({
    DIRECCION: '127.0.0.1',
    PUERTO: '3000',
    BD_PUERTO: '1',
    BD_CONTRASENA_APP: 'contrasena-inventada',
    CLAVES_DE_CIFRADO: `1:${CLAVE}`,
    PIMIENTAS: `1:${CLAVE}`,
    CORREO_SALIENTE: 'smtp://127.0.0.1:1025',
    CORREO_REMITENTE: 'oficina@ejemplo.test',
    CORREO_DE_CONTACTO: 'ayuda@ejemplo.test',
    NOMBRE_DE_CONTACTO: 'Leo',
    ORIGEN_PUBLICO: 'https://oficina.test',
    PROXIES_DE_CONFIANZA: '10.0.0.1',
  });

  expect(haIdoBien).toBe(false);
  expect(mensaje).toContain('repite el comando');
  expect(mensaje).not.toMatch(/contrasena-inventada|a{64}/);
});

it.each([
  [{ alDia: 1, cambiados: 2, pendientes: 0, ilegibles: 0 }, true, 'ya no hacen falta'],
  [{ alDia: 0, cambiados: 0, pendientes: 1, ilegibles: 0 }, false, 'No quites todavía'],
  [{ alDia: 0, cambiados: 5, pendientes: 0, ilegibles: 1 }, false, 'No quites todavía'],
])('solo da permiso para quitar la clave si no queda nada: %o', (recuento, bien, texto) => {
  const { mensaje, haIdoBien } = redactarResultado(recuento, 2);

  expect(haIdoBien).toBe(bien);
  expect(mensaje).toContain(texto);
});
