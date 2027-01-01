import { Inject, Injectable } from '@nestjs/common';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { firmarConPimienta } from '../../infraestructura/cifrado/firmar.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import { type Contador, IntentosRepository } from './intentos.repository.js';
import { contarFalloAlEntrar } from './reglas/avisar-de-fallos.js';
import { SitiosDeLosFallosService } from './sitios-de-los-fallos.service.js';

const TIPO = 'aviso_de_fallos';
const AVISO = 'varios_fallos';

interface Afectada {
  correo: string;
  usuariaId: string | undefined;
}

@Injectable()
export class FallosAlEntrarService {
  constructor(
    private readonly intentos: IntentosRepository,
    private readonly sitios: SitiosDeLosFallosService,
    private readonly avisos: AvisosDeSeguridadService,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  async apuntar({ correo, usuariaId }: Afectada, origen: OrigenDeLaPeticion): Promise<void> {
    const ahora = this.reloj.ahora();
    const contador = this.#crearContador(correo);
    const { aviso, cuantosFallos } = await this.prisma.$transaction(async (transaccion) => {
      const anterior = await this.intentos.leerYBloquear(contador, ahora, transaccion);
      const contado = contarFalloAlEntrar(anterior, ahora);
      await this.intentos.guardar(contador, contado.recuento, transaccion);
      return contado;
    });
    if (!usuariaId) return;
    this.sitios.apuntar(usuariaId, AVISO, origen.ip);
    if (!aviso) return;
    const cuantosSitios = this.sitios.contar(usuariaId, AVISO);
    this.avisos.avisar(usuariaId, aviso, { ...origen, cuantosSitios, cuantosFallos });
  }

  async olvidarLosDespistes(correo: string, transaccion: Transaccion): Promise<void> {
    await this.intentos.ponerACeroSiNoEspera(this.#crearContador(correo), transaccion);
  }

  #crearContador(correo: string): Contador<typeof TIPO> {
    return { tipo: TIPO, claveHash: firmarConPimienta(TIPO, correo, this.entorno.PIMIENTAS) };
  }
}
