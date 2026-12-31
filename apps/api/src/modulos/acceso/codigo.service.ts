import { Inject, Injectable } from '@nestjs/common';
import type { Codigo } from '@oficina/contratos/acceso/codigo';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import type { Paso } from './decoradores/paso.js';
import { DispositivosService } from './dispositivos.service.js';
import type { Contador } from './intentos.repository.js';
import { IntentosService } from './intentos.service.js';
import { PasosRepository } from './pasos.repository.js';
import { buscarIntervalo } from './reglas/totp.js';
import { leerSecretoTotp, lugarEnLaCuenta } from './reglas/secreto-totp.js';
import { SesionesService } from './sesiones.service.js';
import { UsuariasRepository } from './usuarias.repository.js';

export interface Anteriores {
  sesion: string | undefined;
  dispositivo: string | undefined;
}

interface AccesoAbierto {
  sesion: string;
  dispositivo: string | undefined;
}

interface EntradaConCodigo {
  paso: Paso;
  intervalo: bigint;
  confiar: boolean;
  origen: OrigenDeLaPeticion;
  anteriores: Anteriores;
  contadores: Contador[];
}

@Injectable()
export class CodigoService {
  constructor(
    private readonly usuarias: UsuariasRepository,
    private readonly pasos: PasosRepository,
    private readonly sesiones: SesionesService,
    private readonly dispositivos: DispositivosService,
    private readonly intentos: IntentosService,
    private readonly auditoria: AuditoriaRepository,
    private readonly avisos: AvisosDeSeguridadService,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  async comprobar(
    paso: Paso,
    { codigo, confiar }: Codigo,
    origen: OrigenDeLaPeticion,
    anteriores: Anteriores,
  ): Promise<AccesoAbierto> {
    const { usuariaId } = paso;
    const { correo, totpCifrado, totpUltimoIntervalo } =
      await this.usuarias.leerSegundoFactor(usuariaId);
    const contadores = this.intentos.contadoresDe(correo, origen.ip);

    const acceso = await this.intentos.intentar(
      contadores,
      async () => {
        const secreto = leerSecretoTotp(
          lugarEnLaCuenta(usuariaId),
          totpCifrado,
          this.entorno.CLAVES_DE_CIFRADO,
        );
        const intervalo = buscarIntervalo(
          { codigo, secreto, ultimoIntervalo: totpUltimoIntervalo },
          this.reloj.ahora(),
        );
        if (intervalo === undefined) return undefined;
        return this.#abrir({ paso, intervalo, confiar, origen, anteriores, contadores });
      },
      () => this.avisos.avisar(usuariaId, 'varios_fallos'),
    );
    if (acceso) {
      this.avisos.avisar(usuariaId, 'dispositivo_nuevo', origen.navegador);
      return acceso;
    }

    await this.pasos.sumarFallo(paso);
    const { peticionId } = origen;
    await this.auditoria.anotar(usuariaId, { accion: 'entrar', resultado: 'fallido', peticionId });
    throw new ErrorDeDominio('CODIGO_NO_VALIDO');
  }

  #abrir(entrada: EntradaConCodigo): Promise<AccesoAbierto | undefined> {
    const { paso, intervalo, origen, anteriores, contadores } = entrada;
    const { usuariaId } = paso;
    const { navegador, peticionId } = origen;

    return this.prisma.$transaction(async (transaccion) => {
      if (!(await this.usuarias.gastarIntervalo(usuariaId, intervalo, transaccion))) {
        return undefined;
      }
      if (!(await this.pasos.gastar(paso, transaccion))) {
        throw new ErrorDeDominio('PASO_CADUCADO');
      }
      const sesion = await this.sesiones.abrir(
        usuariaId,
        { navegador, haPasadoElCodigo: true, anterior: anteriores.sesion },
        transaccion,
      );
      const dispositivo = await this.#confiarSiLoPide(entrada, transaccion);
      await this.intentos.olvidar(contadores, transaccion);
      await this.auditoria.anotar(
        usuariaId,
        { accion: 'entrar', resultado: 'correcto', peticionId },
        transaccion,
      );
      return { sesion, dispositivo };
    });
  }

  async #confiarSiLoPide(
    { paso: { usuariaId }, confiar, origen, anteriores }: EntradaConCodigo,
    transaccion: Transaccion,
  ): Promise<string | undefined> {
    if (!confiar) return undefined;
    const { navegador, peticionId } = origen;
    await this.auditoria.anotar(
      usuariaId,
      { accion: 'confiar_en_dispositivo', resultado: 'correcto', peticionId },
      transaccion,
    );
    return this.dispositivos.confiar(
      usuariaId,
      { navegador, anterior: anteriores.dispositivo },
      transaccion,
    );
  }
}
