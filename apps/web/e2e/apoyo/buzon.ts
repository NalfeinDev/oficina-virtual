import { once } from 'node:events';
import { createServer, type Server, type Socket } from 'node:net';

import { expect } from '@playwright/test';

import { DIRECCION_LOCAL, PUERTO_CORREO } from './puertos.js';

const FIN_DEL_MENSAJE = '\r\n.\r\n';
const SALTO_AL_PARTIR_LINEAS = /=\r\n/g;
const CARACTER_ESCAPADO = /=([0-9A-F]{2})/g;
const ENLACE = /https:\/\/\S+\/restablecer#[\w-]{43}/;

export class BuzonDeCorreo {
  readonly #cartas: string[] = [];
  readonly #servidor: Server = createServer((conexion) => this.#atender(conexion));

  async abrir(): Promise<void> {
    this.#servidor.listen(PUERTO_CORREO, DIRECCION_LOCAL);
    await once(this.#servidor, 'listening');
  }

  async cerrar(): Promise<void> {
    this.#servidor.close();
    await once(this.#servidor, 'close');
  }

  async esperarEnlace(): Promise<string> {
    let enlace: string | undefined;
    await expect(() => {
      enlace = this.#cartas.map((carta) => ENLACE.exec(carta)?.[0]).findLast(Boolean);
      expect(enlace, 'No ha llegado la carta con el enlace').toBeDefined();
    }).toPass({ timeout: 10_000 });
    return enlace ?? '';
  }

  async esperarAsunto(asunto: string): Promise<void> {
    await expect(() => {
      expect(this.#cartas.some((carta) => carta.includes(`<title>${asunto}</title>`))).toBe(true);
    }).toPass({ timeout: 10_000 });
  }

  #atender(conexion: Socket): void {
    let mensaje: string | undefined;
    conexion.setEncoding('latin1');
    conexion.write('220 buzon\r\n');
    conexion.on('data', (trozo: string) => {
      if (mensaje === undefined) {
        if (trozo.startsWith('DATA')) mensaje = '';
        conexion.write(responder(trozo));
        return;
      }
      mensaje += trozo;
      if (!mensaje.endsWith(FIN_DEL_MENSAJE)) return;
      this.#cartas.push(descodificar(mensaje));
      mensaje = undefined;
      conexion.write('250 guardado\r\n');
    });
  }
}

function responder(orden: string): string {
  if (orden.startsWith('DATA')) return '354 adelante\r\n';
  if (orden.startsWith('QUIT')) return '221 hasta luego\r\n';
  return '250 bien\r\n';
}

function descodificar(mensaje: string): string {
  const bytes = mensaje
    .replaceAll(SALTO_AL_PARTIR_LINEAS, '')
    .replaceAll(CARACTER_ESCAPADO, (_, codigo: string) =>
      String.fromCodePoint(parseInt(codigo, 16)),
    );
  return Buffer.from(bytes, 'latin1').toString('utf8');
}
