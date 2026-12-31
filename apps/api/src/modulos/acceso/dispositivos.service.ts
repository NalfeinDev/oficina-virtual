import { Injectable } from '@nestjs/common';
import type { DispositivosDeConfianza } from '@oficina/contratos/acceso/accesos-abiertos';

import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { armarPagina, calcularTramo } from '../../comun/paginacion/paginar.js';
import {
  crearIdentificador,
  resumirIdentificador,
} from '../../infraestructura/cifrado/identificador.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { ConocidosRepository } from './conocidos.repository.js';
import { DispositivosRepository } from './dispositivos.repository.js';
import { MS_DE_LA_CONFIANZA, sumarMs } from './duraciones.js';
import { describirDispositivo } from './reglas/describir-dispositivo.js';
import { UsuariasRepository } from './usuarias.repository.js';

@Injectable()
export class DispositivosService {
  constructor(
    private readonly dispositivos: DispositivosRepository,
    private readonly conocidos: ConocidosRepository,
    private readonly usuarias: UsuariasRepository,
    private readonly auditoria: AuditoriaRepository,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
  ) {}

  async reconocer(
    usuariaId: string,
    identificador: string | undefined,
    transaccion?: Transaccion,
  ): Promise<string | undefined> {
    if (!identificador) return undefined;
    const dispositivo = await this.dispositivos.buscarVigente(
      usuariaId,
      resumirIdentificador(identificador),
      this.reloj.ahora(),
      transaccion,
    );
    return dispositivo?.id;
  }

  async listar(usuariaId: string, pagina: number): Promise<DispositivosDeConfianza> {
    const [dispositivos, total] = await this.dispositivos.listarVigentes(
      usuariaId,
      this.reloj.ahora(),
      calcularTramo(pagina),
    );
    const elementos = dispositivos.map(({ id, nombre, creadoEn, caducaEn }) => ({
      id,
      nombre,
      creadoEn: creadoEn.toISOString(),
      caducaEn: caducaEn.toISOString(),
    }));
    return armarPagina(pagina, elementos, total);
  }

  olvidar(usuariaId: string, id: string, peticionId: string): Promise<void> {
    return this.prisma.$transaction(async (transaccion) => {
      await this.usuarias.bloquear(usuariaId, transaccion);
      const estaba = await this.dispositivos.borrar(usuariaId, id, transaccion);
      if (!estaba) throw new ErrorDeDominio('NO_ENCONTRADO');
      await this.conocidos.borrarTodos(usuariaId, transaccion);
      await this.auditoria.anotar(
        usuariaId,
        { accion: 'olvidar_dispositivo', resultado: 'correcto', peticionId },
        transaccion,
      );
    });
  }

  async confiar(
    usuariaId: string,
    { navegador, anterior }: { navegador: string; anterior: string | undefined },
    transaccion: Transaccion,
  ): Promise<string> {
    const identificador = crearIdentificador();
    const ahora = this.reloj.ahora();
    if (anterior) {
      await this.dispositivos.borrarPorHash(usuariaId, resumirIdentificador(anterior), transaccion);
    }
    await this.dispositivos.borrarCaducados(usuariaId, ahora, transaccion);
    await this.dispositivos.crear(
      usuariaId,
      {
        identificadorHash: resumirIdentificador(identificador),
        nombre: describirDispositivo(navegador),
        creadoEn: ahora,
        caducaEn: sumarMs(ahora, MS_DE_LA_CONFIANZA),
      },
      transaccion,
    );
    return identificador;
  }
}
