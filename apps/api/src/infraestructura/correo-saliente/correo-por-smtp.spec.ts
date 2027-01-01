import { afterEach, beforeEach, expect, it } from 'vitest';

import { abrirServidorSmtp } from '../../../pruebas/apoyo/servidor-smtp.js';
import { type Entorno, leerEntorno } from '../../configuracion/entorno.js';
import type { Carta } from './correo-saliente.js';
import { CorreoPorSmtp } from './correo-por-smtp.js';

const CARTA: Carta = {
  para: 'vera@ejemplo.test',
  deParteDe: 'Kiro',
  asunto: 'Aviso',
  texto: 'Una línea',
  html: '<p>Una línea</p>',
  imagenes: ['kiro-retrato'],
};

let smtp: Awaited<ReturnType<typeof abrirServidorSmtp>>;
let entorno: Entorno;

beforeEach(async () => {
  smtp = await abrirServidorSmtp();
  entorno = leerEntorno({
    DIRECCION: '127.0.0.1',
    PUERTO: '3000',
    BD_CONTRASENA_APP: 'inventada',
    CLAVES_DE_CIFRADO: `1:${'a'.repeat(64)}`,
    PIMIENTAS: `1:${'b'.repeat(64)}`,
    CORREO_SALIENTE: `smtp://127.0.0.1:${smtp.puerto}`,
    CORREO_REMITENTE: 'oficina@ejemplo.test',
    CORREO_DE_CONTACTO: 'ayuda@ejemplo.test',
    NOMBRE_DE_CONTACTO: 'Leo',
    ORIGEN_PUBLICO: 'https://oficina.test',
    PROXIES_DE_CONFIANZA: '10.0.0.1',
  });
});

afterEach(() => smtp.cerrar());

it('entrega la carta en texto y en HTML, con el remitente de la configuración', async () => {
  await new CorreoPorSmtp(entorno).enviar(CARTA);

  expect(smtp.recibido).toContain('MAIL FROM:<oficina@ejemplo.test>');
  expect(smtp.recibido).toContain('RCPT TO:<vera@ejemplo.test>');
  const todo = smtp.recibido.join('\n');
  expect(todo).toContain('Content-Type: multipart/alternative');
  expect(todo.indexOf('Content-Type: text/plain')).toBeLessThan(
    todo.indexOf('Content-Type: text/html'),
  );
  expect(todo).toMatch(/From: .*oficina@ejemplo\.test/);
  expect(todo).toContain('Content-ID: <kiro-retrato@oficina>');
  expect(todo).toContain('Content-Disposition: inline; filename=kiro-retrato.png');
});

it('un salto de línea en el asunto no añade cabeceras ni destinatarios', async () => {
  await new CorreoPorSmtp(entorno).enviar({
    ...CARTA,
    asunto: 'Aviso\r\nBcc: leo@ejemplo.test',
  });

  const todo = smtp.recibido.join('\n');
  expect(todo).not.toMatch(/^Bcc:/im);
  expect(smtp.recibido.filter((orden) => orden.startsWith('RCPT'))).toHaveLength(1);
});

it('si el servidor no cifra y no es de este equipo, no envía nada', async () => {
  const sinCifrar = { ...entorno.CORREO_SALIENTE, exigirStartTls: true };
  const correo = new CorreoPorSmtp({ ...entorno, CORREO_SALIENTE: sinCifrar });

  await expect(correo.enviar(CARTA)).rejects.toMatchObject({ code: 'ETLS' });
  expect(smtp.recibido.join('\n')).not.toContain('MAIL FROM');
});
