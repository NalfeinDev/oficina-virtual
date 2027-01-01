import { Inject, Injectable } from '@nestjs/common';

import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { firmarConPimienta } from '../../infraestructura/cifrado/firmar.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { type Contador, IntentosRepository } from './intentos.repository.js';
import {
  calcularEsperaPendiente,
  esDeVarios,
  gastaElUltimoLibre,
  type Recuento,
  sumarFallo,
  type TipoDeContador,
} from './reglas/contar-intentos.js';

interface QuienEntra {
  correo: string;
  ip: string;
  conocidoId: string | undefined;
}

@Injectable()
export class IntentosService {
  constructor(
    private readonly intentos: IntentosRepository,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  contadoresDeLaContrasena(quien: QuienEntra & { dispositivoId: string | undefined }): Contador[] {
    if (quien.dispositivoId) return [this.#crearContador('dispositivo', quien.dispositivoId)];
    const contadores = this.contadoresDelCodigo(quien);
    return quien.conocidoId
      ? contadores
      : [...contadores, this.#crearContador('cuenta', quien.correo)];
  }

  contadoresDelCodigo({ correo, ip, conocidoId }: QuienEntra): Contador[] {
    if (conocidoId) return [this.#crearContador('conocido', conocidoId)];
    return [
      this.#crearContador('ip', ip),
      this.#crearContador('cuenta_origen', JSON.stringify([correo, ip])),
    ];
  }

  contadoresDeLaIp(ip: string): Contador[] {
    return [this.#crearContador('ip', ip)];
  }

  contadoresPropios(tipo: 'identificacion' | 'restablecer', usuariaId: string): Contador[] {
    return [this.#crearContador(tipo, usuariaId)];
  }

  async olvidar(contadores: Contador[], transaccion: Transaccion): Promise<void> {
    for (const contador of contadores.filter(({ tipo }) => !esDeVarios(tipo))) {
      await this.intentos.borrar(contador, transaccion);
    }
  }

  async intentar<T>(
    contadores: Contador[],
    comprobar: () => Promise<T | undefined>,
    alFallar?: (haAgotadoLosLibres: boolean) => Promise<void> | void,
  ): Promise<T | undefined> {
    const haAgotadoLosLibres = await this.#apuntar(contadores);
    let haFallado = false;
    try {
      const resultado = await comprobar();
      haFallado = resultado === undefined;
      if (haFallado) await alFallar?.(haAgotadoLosLibres);
      return resultado;
    } finally {
      if (!haFallado) await this.#devolver(contadores);
    }
  }

  #apuntar(contadores: Contador[]): Promise<boolean> {
    const ahora = this.reloj.ahora();
    return this.prisma.$transaction(async (transaccion) => {
      let esElUltimoLibre = false;
      for (const contador of contadores) {
        const recuento = await this.#sumar(contador, ahora, transaccion);
        esElUltimoLibre ||= gastaElUltimoLibre(contador.tipo, recuento);
      }
      return esElUltimoLibre;
    });
  }

  async #sumar(contador: Contador, ahora: Date, transaccion: Transaccion): Promise<Recuento> {
    const anterior = await this.intentos.leerYBloquear(contador, ahora, transaccion);
    const esperaEnSegundos = calcularEsperaPendiente(anterior, ahora);
    if (esperaEnSegundos > 0) throw new ErrorDeDominio('DEMASIADOS_INTENTOS', { esperaEnSegundos });
    const recuento = sumarFallo(contador.tipo, anterior, ahora);
    await this.intentos.guardar(contador, recuento, transaccion);
    return recuento;
  }

  async #devolver(contadores: Contador[]): Promise<void> {
    for (const contador of contadores) await this.intentos.devolver(contador);
  }

  #crearContador(tipo: TipoDeContador, valor: string): Contador {
    return { tipo, claveHash: firmarConPimienta(tipo, valor, this.entorno.PIMIENTAS) };
  }
}
