import { Injectable } from '@nestjs/common';

import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import {
  crearIdentificador,
  resumirIdentificador,
} from '../../infraestructura/cifrado/identificador.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { SitiosService } from '../../infraestructura/sitios/sitios.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { CierreService } from './cierre.service.js';
import type { SesionReconocida } from './decoradores/sesion.js';
import { MS_DE_LA_SESION, sumarMs } from './duraciones.js';
import {
  estaCaducada,
  sigueIdentificada,
  tocaApuntarElUso,
} from './reglas/caducidad-de-la-sesion.js';
import { describirDispositivo } from './reglas/describir-dispositivo.js';
import { DispositivosRepository } from './dispositivos.repository.js';
import { SesionesRepository } from './sesiones.repository.js';
import { UsuariasRepository } from './usuarias.repository.js';

interface Entrada {
  ip: string;
  navegador: string;
  haPasadoElCodigo: boolean;
  dispositivoId?: string | undefined;
  anterior: string | undefined;
}

@Injectable()
export class SesionesService {
  constructor(
    private readonly sesiones: SesionesRepository,
    private readonly dispositivos: DispositivosRepository,
    private readonly cierre: CierreService,
    private readonly sitios: SitiosService,
    private readonly usuarias: UsuariasRepository,
    private readonly auditoria: AuditoriaRepository,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
  ) {}

  async reconocer(identificador: string, { sinAlargarla = false } = {}) {
    const sesion = await this.sesiones.buscarPorHash(resumirIdentificador(identificador));
    const ahora = this.reloj.ahora();
    if (!sesion) throw new ErrorDeDominio('SESION_CERRADA');
    if (estaCaducada(sesion, ahora)) throw new ErrorDeDominio('SIN_SESION');

    const { id, usuariaId } = sesion;
    if (!sinAlargarla && tocaApuntarElUso(sesion, ahora)) {
      await this.sesiones.apuntarUso(usuariaId, id, ahora);
    }
    return { id, usuariaId, estaIdentificada: sigueIdentificada(sesion.verificadaEn, ahora) };
  }

  cerrar(sesion: SesionReconocida, id: string, peticionId: string): Promise<void> {
    const { usuariaId } = sesion;
    return this.prisma.$transaction(async (transaccion) => {
      await this.usuarias.bloquear(usuariaId, transaccion);
      const actual = await this.#leerLaActual(sesion, transaccion);
      const cerrada = await this.sesiones.buscarDispositivo(usuariaId, id, transaccion);
      if (!cerrada) throw new ErrorDeDominio('NO_ENCONTRADO');
      await this.sesiones.borrar(usuariaId, id, transaccion);
      const { dispositivoId } = cerrada;
      if (dispositivoId && dispositivoId !== actual.dispositivoId) {
        const suyo = await this.dispositivos.buscarVarios(usuariaId, [dispositivoId], transaccion);
        await this.cierre.olvidarDispositivos(sesion, suyo, transaccion);
      }
      await this.#anotar(usuariaId, 'cerrar_sesion', peticionId, transaccion);
    });
  }

  cerrarLasDemas(sesion: SesionReconocida, peticionId: string): Promise<void> {
    const { id, usuariaId } = sesion;
    return this.prisma.$transaction(async (transaccion) => {
      await this.usuarias.bloquear(usuariaId, transaccion);
      const { dispositivoId } = await this.#leerLaActual(sesion, transaccion);
      await this.sesiones.borrarLasDemas(usuariaId, id, transaccion);
      const demas = await this.dispositivos.buscarLosDemas(usuariaId, dispositivoId, transaccion);
      await this.cierre.olvidarDispositivos(sesion, demas, transaccion);
      await this.#anotar(usuariaId, 'cerrar_sesion', peticionId, transaccion);
    });
  }

  salir({ id, usuariaId }: SesionReconocida, peticionId: string): Promise<void> {
    return this.prisma.$transaction(async (transaccion) => {
      await this.sesiones.borrar(usuariaId, id, transaccion);
      await this.#anotar(usuariaId, 'salir', peticionId, transaccion);
    });
  }

  async #leerLaActual({ id, usuariaId }: SesionReconocida, transaccion: Transaccion) {
    const actual = await this.sesiones.buscarDispositivo(usuariaId, id, transaccion);
    if (!actual) throw new ErrorDeDominio('SESION_CERRADA');
    return actual;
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
    { ip, navegador, haPasadoElCodigo, dispositivoId, anterior }: Entrada,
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
        dispositivoId,
        ...this.sitios.localizar(ip),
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
