import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Client } from 'pg';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, inject } from 'vitest';

import type { Carta } from '../../src/infraestructura/correo-saliente/correo-saliente.js';
import { EnviosService } from '../../src/infraestructura/correo-saliente/envios.service.js';
import { conectarComo } from '../conexion.js';
import { codigoDe, CONTRASENA, crearUsuaria, type UsuariaDePruebas } from '../fabricas/usuaria.js';
import { crearAplicacion, ORIGEN } from './crear-aplicacion.js';
import { BuzonDePruebas } from './buzon-de-pruebas.js';
import { Navegador } from './navegador.js';

const INICIO = new Date('2026-12-01T10:00:00Z');
const MS_DE_UN_CODIGO = 30_000;
const PROXY_LOCAL = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];

interface Envio {
  ip?: string;
  cookies?: string[];
  origen?: string;
}

export class ApiConBase {
  aplicacion!: NestExpressApplication;
  base!: Client;
  readonly buzon = new BuzonDePruebas();
  lineas: Record<string, unknown>[] = [];
  usuaria!: UsuariaDePruebas;
  ahora = INICIO;
  readonly #propias: string[] = [];
  #pruebasEmpezadas = 0;

  pasar(ms: number): void {
    this.ahora = new Date(this.ahora.getTime() + ms);
  }

  async crearOtraUsuaria(): Promise<UsuariaDePruebas> {
    const usuaria = await crearUsuaria(this.aplicacion);
    this.#propias.push(usuaria.id);
    return usuaria;
  }

  enviar(
    ruta: string,
    cuerpo: object,
    { ip = this.#ipDeLaPrueba(), cookies = [], origen = ORIGEN }: Envio = {},
  ): request.Test {
    return request(this.aplicacion.getHttpServer())
      .post(`/api${ruta}`)
      .set('Origin', origen)
      .set('X-Forwarded-For', ip)
      .set('Cookie', cookies.join('; '))
      .send(cuerpo);
  }

  leer(ruta: string, cookies: string[]): request.Test {
    return request(this.aplicacion.getHttpServer())
      .get(`/api${ruta}`)
      .set('X-Forwarded-For', this.#ipDeLaPrueba())
      .set('Cookie', cookies.join('; '));
  }

  navegador(ip = this.#ipDeLaPrueba()): Navegador {
    return new Navegador(this.aplicacion, ip);
  }

  async entrarDelTodo({ confiar = false, contrasena = CONTRASENA } = {}): Promise<Navegador> {
    const navegador = this.navegador();
    await navegador.enviar('/entrar', { correo: this.usuaria.correo, contrasena });
    const codigo = codigoDe(this.usuaria, this.ahora);
    const { ok, status } = await navegador.enviar('/codigo', { codigo, confiar });
    if (!ok) throw new Error(`No ha entrado: ${status}`);
    return navegador;
  }

  async entrarOtraVez(datos: { contrasena?: string; confiar?: boolean } = {}): Promise<Navegador> {
    this.pasar(MS_DE_UN_CODIGO);
    return this.entrarDelTodo(datos);
  }

  async contar(tabla: string): Promise<number> {
    const { rowCount } = await this.base.query(`SELECT 1 FROM ${tabla} WHERE usuaria_id = $1`, [
      this.usuaria.id,
    ]);
    return rowCount ?? 0;
  }

  async abrir(): Promise<void> {
    const { puerto, contrasenas } = inject('baseDePruebas');
    this.base = await conectarComo('oficina_migraciones');
    const { aplicacion, lineas } = await crearAplicacion({
      entorno: {
        BD_PUERTO: puerto,
        BD_CONTRASENA_APP: contrasenas.oficina_app,
        PROXIES_DE_CONFIANZA: PROXY_LOCAL,
      },
      ahora: () => this.ahora,
      correo: this.buzon,
    });
    this.aplicacion = aplicacion;
    this.lineas = lineas;
  }

  async empezarPrueba(): Promise<void> {
    this.ahora = INICIO;
    this.buzon.cartas.length = 0;
    this.#pruebasEmpezadas += 1;
    this.usuaria = await this.crearOtraUsuaria();
  }

  async leerCartas(): Promise<Carta[]> {
    await this.aplicacion.get(EnviosService, { strict: false }).esperarATodos();
    return this.buzon.cartas;
  }

  async limpiar(): Promise<void> {
    await this.leerCartas();
    await this.base.query('DELETE FROM usuarias WHERE id = ANY($1)', [this.#propias]);
    await this.base.query('DELETE FROM intentos_acceso');
    await this.base.query('DELETE FROM auditoria');
  }

  async cerrar(): Promise<void> {
    await this.aplicacion.close();
    await this.base.end();
  }

  #ipDeLaPrueba(): string {
    return `198.51.100.${this.#pruebasEmpezadas}`;
  }
}

export function prepararApiConBase(): ApiConBase {
  const api = new ApiConBase();
  beforeAll(() => api.abrir());
  beforeEach(() => api.empezarPrueba());
  afterEach(() => api.limpiar());
  afterAll(() => api.cerrar());
  return api;
}
