import { Injectable } from '@nestjs/common';
import type { Codigo } from '@oficina/contratos/acceso/codigo';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import type { Paso } from './decoradores/paso.js';
import { DispositivosService } from './dispositivos.service.js';
import type { Contador } from './intentos.repository.js';
import { IntentosService } from './intentos.service.js';
import { PasosRepository } from './pasos.repository.js';
import type { TipoDeAviso } from './reglas/carta-de-aviso.js';
import { type MedioDelSegundoFactor, SegundoFactorService } from './segundo-factor.service.js';
import { SesionesService } from './sesiones.service.js';
import { UsuariasRepository } from './usuarias.repository.js';

export interface Anteriores {
  sesion: string | undefined;
  dispositivo: string | undefined;
}

interface AccesoAbierto {
  sesion: string;
  dispositivo: string | undefined;
  medio: MedioDelSegundoFactor;
}

const AVISOS_AL_ENTRAR = {
  movil: 'dispositivo_nuevo',
  recuperacion: 'codigo_de_recuperacion_usado',
} as const satisfies Record<MedioDelSegundoFactor, TipoDeAviso>;

interface EntradaConCodigo {
  paso: Paso;
  codigo: string;
  confiar: boolean;
  origen: OrigenDeLaPeticion;
  anteriores: Anteriores;
  contadores: Contador[];
}

@Injectable()
export class CodigoService {
  constructor(
    private readonly usuarias: UsuariasRepository,
    private readonly segundoFactor: SegundoFactorService,
    private readonly pasos: PasosRepository,
    private readonly sesiones: SesionesService,
    private readonly dispositivos: DispositivosService,
    private readonly intentos: IntentosService,
    private readonly auditoria: AuditoriaRepository,
    private readonly avisos: AvisosDeSeguridadService,
    private readonly prisma: PrismaService,
  ) {}

  async comprobar(
    paso: Paso,
    { codigo, confiar }: Codigo,
    origen: OrigenDeLaPeticion,
    anteriores: Anteriores,
  ): Promise<AccesoAbierto> {
    const { usuariaId } = paso;
    const { correo } = await this.usuarias.leerPresentacion(usuariaId);
    const contadores = this.intentos.contadoresDe(correo, origen.ip);

    const acceso = await this.intentos.intentar(
      contadores,
      () => this.#abrir({ paso, codigo, confiar, origen, anteriores, contadores }),
      () => this.avisos.avisar(usuariaId, 'varios_fallos'),
    );
    if (acceso) {
      this.avisos.avisar(usuariaId, AVISOS_AL_ENTRAR[acceso.medio], origen.navegador);
      return acceso;
    }

    await this.pasos.sumarFallo(paso);
    const { peticionId } = origen;
    await this.auditoria.anotar(usuariaId, { accion: 'entrar', resultado: 'fallido', peticionId });
    throw new ErrorDeDominio('CODIGO_NO_VALIDO');
  }

  #abrir(entrada: EntradaConCodigo): Promise<AccesoAbierto | undefined> {
    const { paso, codigo, origen, anteriores, contadores } = entrada;
    const { usuariaId } = paso;
    const { navegador, peticionId } = origen;

    return this.prisma.$transaction(async (transaccion) => {
      const medio = await this.segundoFactor.gastar(usuariaId, codigo, peticionId, transaccion);
      if (!medio) return undefined;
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
      return { sesion, dispositivo, medio };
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
