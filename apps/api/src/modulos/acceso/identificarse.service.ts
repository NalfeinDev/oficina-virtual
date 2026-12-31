import { Injectable } from '@nestjs/common';
import type { Identificarse } from '@oficina/contratos/acceso/cuenta';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import { ContrasenasService } from './contrasenas.service.js';
import type { SesionReconocida } from './decoradores/sesion.js';
import { IntentosService } from './intentos.service.js';
import { type MedioDelSegundoFactor, SegundoFactorService } from './segundo-factor.service.js';
import { SesionesRepository } from './sesiones.repository.js';
import { UsuariasRepository } from './usuarias.repository.js';

@Injectable()
export class IdentificarseService {
  constructor(
    private readonly usuarias: UsuariasRepository,
    private readonly contrasenas: ContrasenasService,
    private readonly segundoFactor: SegundoFactorService,
    private readonly sesiones: SesionesRepository,
    private readonly intentos: IntentosService,
    private readonly auditoria: AuditoriaRepository,
    private readonly avisos: AvisosDeSeguridadService,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
  ) {}

  async identificar(
    sesion: SesionReconocida,
    { contrasena, codigo }: Identificarse,
    { ip, navegador, peticionId }: OrigenDeLaPeticion,
  ): Promise<void> {
    const { usuariaId } = sesion;
    const cuenta = await this.usuarias.leerCuenta(usuariaId);

    const medio = await this.intentos.intentar(
      this.intentos.contadoresDe(cuenta.correo, ip),
      async () => {
        if (!(await this.contrasenas.comprobar(contrasena, cuenta))) return undefined;
        return this.#gastarCodigo(sesion, codigo, peticionId);
      },
      () => this.avisos.avisar(usuariaId, 'varios_fallos'),
    );
    if (!medio) await this.#rechazar(usuariaId, peticionId);
    if (medio === 'recuperacion') {
      this.avisos.avisar(usuariaId, 'codigo_de_recuperacion_usado', navegador);
    }
  }

  #gastarCodigo(
    { id, usuariaId }: SesionReconocida,
    codigo: string,
    peticionId: string,
  ): Promise<MedioDelSegundoFactor | undefined> {
    return this.prisma.$transaction(async (transaccion) => {
      const medio = await this.segundoFactor.gastar(usuariaId, codigo, peticionId, transaccion);
      if (!medio) return undefined;
      const ahora = this.reloj.ahora();
      await this.sesiones.apuntarIdentificacion(usuariaId, id, ahora, transaccion);
      await this.auditoria.anotar(
        usuariaId,
        { accion: 'identificar_de_nuevo', resultado: 'correcto', peticionId },
        transaccion,
      );
      return medio;
    });
  }

  async #rechazar(usuariaId: string, peticionId: string): Promise<never> {
    await this.auditoria.anotar(usuariaId, {
      accion: 'identificar_de_nuevo',
      resultado: 'fallido',
      peticionId,
    });
    throw new ErrorDeDominio('IDENTIFICACION_NO_VALIDA');
  }
}
