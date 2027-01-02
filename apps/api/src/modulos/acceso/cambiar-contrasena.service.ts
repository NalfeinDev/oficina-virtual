import { Injectable } from '@nestjs/common';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import { CierreService, type NavegadorQueSigue } from './cierre.service.js';
import { CierreDelCodigoService } from './cierre-del-codigo.service.js';
import { ContrasenaNuevaService } from './contrasena-nueva.service.js';
import { ContrasenasService } from './contrasenas.service.js';
import type { SesionReconocida } from './decoradores/sesion.js';
import { UsuariasRepository } from './usuarias.repository.js';

@Injectable()
export class CambiarContrasenaService {
  constructor(
    private readonly usuarias: UsuariasRepository,
    private readonly contrasenas: ContrasenasService,
    private readonly contrasenaNueva: ContrasenaNuevaService,
    private readonly cierre: CierreService,
    private readonly cierreDelCodigo: CierreDelCodigoService,
    private readonly auditoria: AuditoriaRepository,
    private readonly avisos: AvisosDeSeguridadService,
    private readonly prisma: PrismaService,
  ) {}

  async cambiar(
    sesion: SesionReconocida,
    contrasena: string,
    origen: OrigenDeLaPeticion,
  ): Promise<NavegadorQueSigue> {
    const { usuariaId } = sesion;
    const quien = { ip: origen.ip, cola: 'reconocidos' } as const;
    const cuenta = await this.usuarias.leerCuenta(usuariaId);
    await this.contrasenaNueva.exigirQueSeaSegura(contrasena, cuenta);
    if (await this.contrasenas.comprobar(contrasena, cuenta, quien)) {
      throw new ErrorDeDominio('DATOS_NO_VALIDOS', {
        campos: { contrasena: ['Es la misma que ya tienes. Elige otra.'] },
      });
    }

    const nueva = await this.contrasenas.crear(contrasena, quien);
    const navegador = await this.prisma.$transaction(async (transaccion) => {
      await this.usuarias.bloquear(usuariaId, transaccion);
      const haCambiado = await this.usuarias.cambiarContrasena(
        usuariaId,
        cuenta.contrasenaHash,
        nueva,
        transaccion,
      );
      if (!haCambiado) throw new ErrorDeDominio('SESION_CERRADA');
      await this.cierreDelCodigo.abrir(usuariaId, transaccion);
      await this.auditoria.anotar(
        usuariaId,
        { accion: 'cambiar_contrasena', resultado: 'correcto', peticionId: origen.peticionId },
        transaccion,
      );
      return this.cierre.cerrarLoDemas(sesion, transaccion);
    });
    this.avisos.avisar(usuariaId, 'contrasena_cambiada', origen);
    return navegador;
  }
}
