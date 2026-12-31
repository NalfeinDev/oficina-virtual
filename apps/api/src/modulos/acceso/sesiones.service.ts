import { Injectable } from '@nestjs/common';
import type { SesionesAbiertas } from '@oficina/contratos/acceso/accesos-abiertos';

import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { armarPagina, calcularTramo } from '../../comun/paginacion/paginar.js';
import {
  crearIdentificador,
  resumirIdentificador,
} from '../../infraestructura/cifrado/identificador.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import type { SesionReconocida } from './decoradores/sesion.js';
import { MS_DE_LA_SESION, sumarMs } from './duraciones.js';
import {
  calcularLimiteSinUso,
  estaCaducada,
  sigueIdentificada,
  tocaApuntarElUso,
} from './reglas/caducidad-de-la-sesion.js';
import { describirDispositivo } from './reglas/describir-dispositivo.js';
import { SesionesRepository } from './sesiones.repository.js';
import { UsuariasRepository } from './usuarias.repository.js';

interface Entrada {
  navegador: string;
  haPasadoElCodigo: boolean;
  anterior: string | undefined;
}

@Injectable()
export class SesionesService {
  constructor(
    private readonly sesiones: SesionesRepository,
    private readonly usuarias: UsuariasRepository,
    private readonly auditoria: AuditoriaRepository,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
  ) {}

  async reconocer(identificador: string) {
    const sesion = await this.sesiones.buscarPorHash(resumirIdentificador(identificador));
    const ahora = this.reloj.ahora();
    if (!sesion || estaCaducada(sesion, ahora)) return undefined;

    const { id, usuariaId } = sesion;
    if (tocaApuntarElUso(sesion, ahora)) await this.sesiones.apuntarUso(usuariaId, id, ahora);
    return { id, usuariaId, estaIdentificada: sigueIdentificada(sesion.verificadaEn, ahora) };
  }

  async listar(
    { id: idActual, usuariaId }: SesionReconocida,
    pagina: number,
  ): Promise<SesionesAbiertas> {
    const ahora = this.reloj.ahora();
    const [sesiones, total] = await this.sesiones.listarVigentes(usuariaId, {
      ahora,
      usadasDesde: calcularLimiteSinUso(ahora),
      tramo: calcularTramo(pagina),
    });
    const elementos = sesiones.map(({ id, dispositivo, creadoEn, ultimoUsoEn }) => ({
      id,
      dispositivo,
      creadaEn: creadoEn.toISOString(),
      ultimoUsoEn: ultimoUsoEn.toISOString(),
      esLaActual: id === idActual,
    }));
    return armarPagina(pagina, elementos, total);
  }

  cerrar(usuariaId: string, id: string, peticionId: string): Promise<void> {
    return this.prisma.$transaction(async (transaccion) => {
      const estaba = await this.sesiones.borrar(usuariaId, id, transaccion);
      if (!estaba) throw new ErrorDeDominio('NO_ENCONTRADO');
      await this.#anotar(usuariaId, 'cerrar_sesion', peticionId, transaccion);
    });
  }

  cerrarLasDemas({ id, usuariaId }: SesionReconocida, peticionId: string): Promise<void> {
    return this.prisma.$transaction(async (transaccion) => {
      await this.usuarias.bloquear(usuariaId, transaccion);
      await this.sesiones.borrarLasDemas(usuariaId, id, transaccion);
      await this.#anotar(usuariaId, 'cerrar_sesion', peticionId, transaccion);
    });
  }

  salir({ id, usuariaId }: SesionReconocida, peticionId: string): Promise<void> {
    return this.prisma.$transaction(async (transaccion) => {
      await this.sesiones.borrar(usuariaId, id, transaccion);
      await this.#anotar(usuariaId, 'salir', peticionId, transaccion);
    });
  }

  async #anotar(
    usuariaId: string,
    accion: 'salir' | 'cerrar_sesion',
    peticionId: string,
    transaccion: Transaccion,
  ): Promise<void> {
    await this.auditoria.anotar(
      usuariaId,
      { accion, resultado: 'correcto', peticionId },
      transaccion,
    );
  }

  async abrir(
    usuariaId: string,
    { navegador, haPasadoElCodigo, anterior }: Entrada,
    transaccion: Transaccion,
  ): Promise<string> {
    const identificador = crearIdentificador();
    const ahora = this.reloj.ahora();
    if (anterior) {
      await this.sesiones.borrarPorHash(usuariaId, resumirIdentificador(anterior), transaccion);
    }
    await this.sesiones.borrarCaducadas(usuariaId, ahora, transaccion);
    await this.sesiones.crear(
      usuariaId,
      {
        identificadorHash: resumirIdentificador(identificador),
        dispositivo: describirDispositivo(navegador),
        creadoEn: ahora,
        ultimoUsoEn: ahora,
        verificadaEn: haPasadoElCodigo ? ahora : null,
        caducaEn: sumarMs(ahora, MS_DE_LA_SESION),
      },
      transaccion,
    );
    return identificador;
  }
}
