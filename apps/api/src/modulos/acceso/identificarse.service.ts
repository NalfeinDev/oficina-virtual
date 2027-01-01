import { Injectable } from '@nestjs/common';
import type { Identificarse } from '@oficina/contratos/acceso/cuenta';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import { CierreDelCodigoService } from './cierre-del-codigo.service.js';
import { ContrasenasService } from './contrasenas.service.js';
import type { SesionReconocida } from './decoradores/sesion.js';
import { FallosAlEntrarService } from './fallos-al-entrar.service.js';
import { FallosDelCodigoService } from './fallos-del-codigo.service.js';
import type { Contador } from './intentos.repository.js';
import { IntentosService } from './intentos.service.js';
import { type MedioDelSegundoFactor, SegundoFactorService } from './segundo-factor.service.js';
import { SesionesRepository } from './sesiones.repository.js';
import { UsuariasRepository } from './usuarias.repository.js';

type MotivoDelRechazo = 'IDENTIFICACION_NO_VALIDA' | 'CODIGO_YA_USADO';

interface Identificacion {
  codigo: string;
  contadores: Contador[];
  peticionId: string;
}

@Injectable()
export class IdentificarseService {
  constructor(
    private readonly usuarias: UsuariasRepository,
    private readonly contrasenas: ContrasenasService,
    private readonly segundoFactor: SegundoFactorService,
    private readonly sesiones: SesionesRepository,
    private readonly intentos: IntentosService,
    private readonly fallosAlEntrar: FallosAlEntrarService,
    private readonly fallosDelCodigo: FallosDelCodigoService,
    private readonly cierreDelCodigo: CierreDelCodigoService,
    private readonly auditoria: AuditoriaRepository,
    private readonly avisos: AvisosDeSeguridadService,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
  ) {}

  async identificar(
    sesion: SesionReconocida,
    { contrasena, codigo }: Identificarse,
    origen: OrigenDeLaPeticion,
  ): Promise<void> {
    const { usuariaId } = sesion;
    const { peticionId } = origen;
    const cuenta = await this.usuarias.leerCuenta(usuariaId);

    const contadores = this.intentos.contadoresPropios('identificacion', usuariaId);
    let esBuenaLaContrasena = false;
    let motivo: MotivoDelRechazo = 'IDENTIFICACION_NO_VALIDA';
    const medio = await this.intentos.intentar(
      contadores,
      async () => {
        esBuenaLaContrasena = await this.contrasenas.comprobar(contrasena, cuenta);
        if (!esBuenaLaContrasena) return undefined;
        return this.#gastarCodigo(sesion, { codigo, contadores, peticionId });
      },
      async (haAgotadoLosLibres) => {
        if (esBuenaLaContrasena) {
          if (await this.segundoFactor.acabaDeUsarse(usuariaId, codigo)) motivo = 'CODIGO_YA_USADO';
          const haLlegadoAlLimite =
            haAgotadoLosLibres || (await this.cierreDelCodigo.estaCerrado(usuariaId));
          await this.fallosDelCodigo.apuntar(usuariaId, haLlegadoAlLimite, origen);
        } else await this.fallosAlEntrar.apuntar({ correo: cuenta.correo, usuariaId }, origen);
      },
    );
    if (!medio) await this.#rechazar(usuariaId, motivo, peticionId);
    if (medio === 'recuperacion') {
      this.avisos.avisar(usuariaId, 'codigo_de_recuperacion_usado', origen);
    }
  }

  #gastarCodigo(
    { id, usuariaId }: SesionReconocida,
    { codigo, contadores, peticionId }: Identificacion,
  ): Promise<MedioDelSegundoFactor | undefined> {
    return this.prisma.$transaction(async (transaccion) => {
      await this.usuarias.bloquear(usuariaId, transaccion);
      await this.cierreDelCodigo.exigirAbierto(usuariaId, transaccion);
      const medio = await this.segundoFactor.gastar(usuariaId, codigo, peticionId, transaccion);
      if (!medio) {
        await this.cierreDelCodigo.sumarFallo(usuariaId, transaccion);
        return undefined;
      }
      await this.intentos.olvidar(contadores, transaccion);
      await this.fallosDelCodigo.olvidar(usuariaId, transaccion);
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

  async #rechazar(usuariaId: string, motivo: MotivoDelRechazo, peticionId: string): Promise<never> {
    await this.auditoria.anotar(usuariaId, {
      accion: 'identificar_de_nuevo',
      resultado: 'fallido',
      peticionId,
    });
    await this.cierreDelCodigo.exigirAbierto(usuariaId);
    throw new ErrorDeDominio(motivo);
  }
}
