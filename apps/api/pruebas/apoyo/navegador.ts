import type { INestApplication } from '@nestjs/common';
import request, { type Response } from 'supertest';

import { leerCookiesNuevas } from './cookies.js';
import { ORIGEN } from './crear-aplicacion.js';

type Metodo = 'get' | 'post' | 'put' | 'delete';

export class Navegador {
  cookies: Record<string, string> = {};
  readonly #aplicacion: INestApplication;
  readonly #ip: string;

  constructor(aplicacion: INestApplication, ip = '127.0.0.1') {
    this.#aplicacion = aplicacion;
    this.#ip = ip;
  }

  leer(ruta: string): Promise<Response> {
    return this.#pedir('get', ruta);
  }

  enviar(ruta: string, cuerpo: object = {}): Promise<Response> {
    return this.#pedir('post', ruta, cuerpo);
  }

  cambiar(ruta: string, cuerpo: object): Promise<Response> {
    return this.#pedir('put', ruta, cuerpo);
  }

  borrar(ruta: string): Promise<Response> {
    return this.#pedir('delete', ruta);
  }

  leerDe(ruta: string): Promise<Response> {
    return this.#pedirA('get', ruta);
  }

  enviarA(ruta: string, cuerpo: object): Promise<Response> {
    return this.#pedirA('post', ruta, cuerpo);
  }

  cambiarEn(ruta: string, cuerpo: object): Promise<Response> {
    return this.#pedirA('put', ruta, cuerpo);
  }

  borrarDe(ruta: string): Promise<Response> {
    return this.#pedirA('delete', ruta);
  }

  #pedir(metodo: Metodo, ruta: string, cuerpo?: object): Promise<Response> {
    return this.#pedirA(metodo, `/acceso${ruta}`, cuerpo);
  }

  async #pedirA(metodo: Metodo, ruta: string, cuerpo?: object): Promise<Response> {
    const peticion = request(this.#aplicacion.getHttpServer())[metodo](`/api${ruta}`);
    const respuesta = await peticion
      .set('Origin', ORIGEN)
      .set('X-Forwarded-For', this.#ip)
      .set('User-Agent', 'Mozilla/5.0 (iPhone) Version/19.0 Safari/604.1')
      .set('Cookie', this.#escribirCookies())
      .send(cuerpo);
    this.cookies = { ...this.cookies, ...leerCookiesNuevas(respuesta) };
    return respuesta;
  }

  #escribirCookies(): string {
    return Object.entries(this.cookies)
      .map(([nombre, valor]) => `${nombre}=${valor}`)
      .join('; ');
  }
}
