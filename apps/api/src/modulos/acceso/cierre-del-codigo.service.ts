import { Inject, Injectable } from '@nestjs/common';

import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { firmarConPimienta } from '../../infraestructura/cifrado/firmar.js';
import type { Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { FallosDelCodigoService } from './fallos-del-codigo.service.js';
import { type Contador, IntentosRepository } from './intentos.repository.js';
import { sumarFalloDelDia } from './reglas/codigos-del-dia.js';
import { UsuariasRepository } from './usuarias.repository.js';

const TIPO = 'codigo_del_dia';

@Injectable()
export class CierreDelCodigoService {
  constructor(
    private readonly intentos: IntentosRepository,
    private readonly usuarias: UsuariasRepository,
    private readonly fallosDelCodigo: FallosDelCodigoService,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  estaCerrado(usuariaId: string, transaccion?: Transaccion): Promise<boolean> {
    return this.usuarias.tieneElCodigoCerrado(usuariaId, transaccion);
  }

  async exigirAbierto(usuariaId: string, transaccion?: Transaccion): Promise<void> {
    if (await this.estaCerrado(usuariaId, transaccion)) {
      throw new ErrorDeDominio('HAY_QUE_CAMBIAR_LA_CONTRASENA');
    }
  }

  async sumarFallo(usuariaId: string, transaccion: Transaccion, cuantos: 0 | 1 = 1): Promise<void> {
    const ahora = this.reloj.ahora();
    const contador = this.#crearContador(usuariaId);
    const anterior = await this.intentos.leerYBloquear(contador, ahora, transaccion);
    const { hayQueCerrar, recuento } = sumarFalloDelDia(anterior, ahora, cuantos);
    await this.intentos.guardar(contador, recuento, transaccion);
    if (hayQueCerrar) await this.usuarias.cerrarElCodigo(usuariaId, ahora, transaccion);
  }

  async abrir(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await this.usuarias.cerrarElCodigo(usuariaId, null, transaccion);
    await this.intentos.borrar(this.#crearContador(usuariaId), transaccion);
    await this.fallosDelCodigo.empezarDeNuevo(usuariaId, transaccion);
  }

  #crearContador(usuariaId: string): Contador<typeof TIPO> {
    return { tipo: TIPO, claveHash: firmarConPimienta(TIPO, usuariaId, this.entorno.PIMIENTAS) };
  }
}
