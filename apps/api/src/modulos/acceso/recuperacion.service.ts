import { Inject, Injectable } from '@nestjs/common';
import { CODIGOS_DE_RECUPERACION } from '@oficina/contratos/acceso/segundo-factor';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { firmarConPimienta } from '../../infraestructura/cifrado/firmar.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import type { SesionReconocida } from './decoradores/sesion.js';
import { RecuperacionRepository } from './recuperacion.repository.js';
import {
  crearCodigoDeRecuperacion,
  presentarCodigoDeRecuperacion,
} from './reglas/codigo-de-recuperacion.js';
import { SesionesRepository } from './sesiones.repository.js';
import { UsuariasRepository } from './usuarias.repository.js';

const PROPOSITO = 'codigo_recuperacion';

@Injectable()
export class RecuperacionService {
  constructor(
    private readonly recuperacion: RecuperacionRepository,
    private readonly usuarias: UsuariasRepository,
    private readonly sesiones: SesionesRepository,
    private readonly auditoria: AuditoriaRepository,
    private readonly avisos: AvisosDeSeguridadService,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  contarSinUsar(usuariaId: string): Promise<number> {
    return this.recuperacion.contarSinUsar(usuariaId);
  }

  gastar(usuariaId: string, codigo: string, transaccion: Transaccion): Promise<boolean> {
    const { PIMIENTAS } = this.entorno;
    const posiblesHash = [...PIMIENTAS.claves.keys()].map((version) =>
      firmarConPimienta(PROPOSITO, codigo, PIMIENTAS, version),
    );
    return this.recuperacion.gastar(usuariaId, posiblesHash, this.reloj.ahora(), transaccion);
  }

  async crearNuevos(
    { id, usuariaId }: SesionReconocida,
    origen: OrigenDeLaPeticion,
  ): Promise<string[]> {
    const codigos = await this.prisma.$transaction(async (transaccion) => {
      await this.usuarias.bloquear(usuariaId, transaccion);
      if (!(await this.sesiones.sigueAbierta(usuariaId, id, transaccion))) {
        throw new ErrorDeDominio('SESION_CERRADA');
      }
      const nuevos = await this.renovar(usuariaId, transaccion);
      await this.auditoria.anotar(
        usuariaId,
        {
          accion: 'crear_codigos_recuperacion',
          resultado: 'correcto',
          peticionId: origen.peticionId,
        },
        transaccion,
      );
      return nuevos;
    });
    this.avisos.avisar(usuariaId, 'codigos_de_recuperacion_nuevos', origen);
    return codigos;
  }

  async renovar(usuariaId: string, transaccion: Transaccion): Promise<string[]> {
    const codigos = Array.from({ length: CODIGOS_DE_RECUPERACION }, crearCodigoDeRecuperacion);
    await this.recuperacion.sustituir(
      usuariaId,
      codigos.map((codigo) => firmarConPimienta(PROPOSITO, codigo, this.entorno.PIMIENTAS)),
      this.reloj.ahora(),
      transaccion,
    );
    return codigos.map(presentarCodigoDeRecuperacion);
  }
}
