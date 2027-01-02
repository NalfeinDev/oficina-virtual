import { Injectable } from '@nestjs/common';

import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import {
  crearIdentificador,
  resumirIdentificador,
} from '../../infraestructura/cifrado/identificador.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { CierreService } from './cierre.service.js';
import type { SesionReconocida } from './decoradores/sesion.js';
import { DispositivosRepository } from './dispositivos.repository.js';
import { MS_DE_LA_CONFIANZA, sumarMs } from './duraciones.js';
import { describirDispositivo } from './reglas/describir-dispositivo.js';
import { UsuariasRepository } from './usuarias.repository.js';
import { NADIE } from './reglas/nadie.js';

interface NavegadorDeConfianza {
  navegador: string;
  anterior: string | undefined;
  conocidoId: string;
}

@Injectable()
export class DispositivosService {
  constructor(
    private readonly dispositivos: DispositivosRepository,
    private readonly cierre: CierreService,
    private readonly usuarias: UsuariasRepository,
    private readonly auditoria: AuditoriaRepository,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
  ) {}

  async reconocer(
    usuariaId: string | undefined,
    identificador: string | undefined,
    transaccion?: Transaccion,
  ): Promise<string | undefined> {
    if (!identificador) return undefined;
    const dispositivo = await this.dispositivos.buscarVigente(
      usuariaId ?? NADIE,
      resumirIdentificador(identificador),
      this.reloj.ahora(),
      transaccion,
    );
    return dispositivo?.id;
  }

  olvidar(sesion: SesionReconocida, id: string, peticionId: string): Promise<void> {
    const { usuariaId } = sesion;
    return this.prisma.$transaction(async (transaccion) => {
      await this.usuarias.bloquear(usuariaId, transaccion);
      const encontrados = await this.dispositivos.buscarVarios(usuariaId, [id], transaccion);
      if (encontrados.length === 0) throw new ErrorDeDominio('NO_ENCONTRADO');
      await this.cierre.olvidarDispositivos(sesion, encontrados, transaccion);
      await this.auditoria.anotar(
        usuariaId,
        { accion: 'olvidar_dispositivo', resultado: 'correcto', peticionId },
        transaccion,
      );
    });
  }

  async confiar(
    usuariaId: string,
    { navegador, anterior, conocidoId }: NavegadorDeConfianza,
    transaccion: Transaccion,
  ): Promise<{ id: string; identificador: string }> {
    const identificador = crearIdentificador();
    const ahora = this.reloj.ahora();
    if (anterior) {
      await this.dispositivos.borrarPorHash(usuariaId, resumirIdentificador(anterior), transaccion);
    }
    await this.dispositivos.borrarCaducados(usuariaId, ahora, transaccion);
    const id = await this.dispositivos.crear(
      usuariaId,
      {
        identificadorHash: resumirIdentificador(identificador),
        nombre: describirDispositivo(navegador),
        conocidoId,
        creadoEn: ahora,
        caducaEn: sumarMs(ahora, MS_DE_LA_CONFIANZA),
      },
      transaccion,
    );
    return { id, identificador };
  }
}
