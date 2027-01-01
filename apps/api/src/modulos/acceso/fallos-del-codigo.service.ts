import { Inject, Injectable } from '@nestjs/common';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { firmarConPimienta } from '../../infraestructura/cifrado/firmar.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import { type Contador, IntentosRepository } from './intentos.repository.js';
import { contarFalloDelCodigo } from './reglas/fallos-del-codigo.js';
import { SitiosDeLosFallosService } from './sitios-de-los-fallos.service.js';

const TIPO = 'codigo_fallido';
const AVISO = 'contrasena_conocida';

@Injectable()
export class FallosDelCodigoService {
  constructor(
    private readonly intentos: IntentosRepository,
    private readonly sitios: SitiosDeLosFallosService,
    private readonly avisos: AvisosDeSeguridadService,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  async apuntar(
    usuariaId: string,
    haLlegadoAlLimite: boolean,
    origen: OrigenDeLaPeticion,
  ): Promise<void> {
    this.sitios.apuntar(usuariaId, AVISO, origen.ip);
    const ahora = this.reloj.ahora();
    const contador = this.#crearContador(usuariaId);
    const hayQueAvisar = await this.prisma.$transaction(async (transaccion) => {
      const anterior = await this.intentos.leerYBloquear(contador, ahora, transaccion);
      const resultado = contarFalloDelCodigo(anterior, { haLlegadoAlLimite, ahora });
      await this.intentos.guardar(contador, resultado.recuento, transaccion);
      return resultado.hayQueAvisar;
    });
    if (!hayQueAvisar) return;
    const cuantosSitios = this.sitios.contar(usuariaId, AVISO);
    this.avisos.avisar(usuariaId, AVISO, { ...origen, cuantosSitios });
  }

  async olvidar(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await this.intentos.ponerACero(this.#crearContador(usuariaId), transaccion);
    this.sitios.olvidar(usuariaId);
  }

  async empezarDeNuevo(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await this.intentos.borrar(this.#crearContador(usuariaId), transaccion);
  }

  #crearContador(usuariaId: string): Contador<typeof TIPO> {
    return { tipo: TIPO, claveHash: firmarConPimienta(TIPO, usuariaId, this.entorno.PIMIENTAS) };
  }
}
