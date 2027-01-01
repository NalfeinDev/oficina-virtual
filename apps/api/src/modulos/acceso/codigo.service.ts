import { Injectable } from '@nestjs/common';
import type { Codigo } from '@oficina/contratos/acceso/codigo';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import { CierreDelCodigoService } from './cierre-del-codigo.service.js';
import { ConocidosService } from './conocidos.service.js';
import type { Paso } from './decoradores/paso.js';
import { DispositivosService } from './dispositivos.service.js';
import { FallosAlEntrarService } from './fallos-al-entrar.service.js';
import { FallosDelCodigoService } from './fallos-del-codigo.service.js';
import type { Contador } from './intentos.repository.js';
import { IntentosService } from './intentos.service.js';
import { PasosRepository } from './pasos.repository.js';
import type { TipoDeAviso } from './reglas/carta-de-aviso.js';
import { type MedioDelSegundoFactor, SegundoFactorService } from './segundo-factor.service.js';
import { SesionesService } from './sesiones.service.js';
import { UsuariasRepository } from './usuarias.repository.js';

export interface CookiesAnteriores {
  sesion: string | undefined;
  dispositivo: string | undefined;
  conocido: string | undefined;
}

interface AccesoAbierto {
  sesion: string;
  dispositivo: string | undefined;
  conocido: string;
  aviso: TipoDeAviso | undefined;
}

interface EntradaConCodigo {
  paso: Paso;
  correo: string;
  codigo: string;
  confiar: boolean;
  origen: OrigenDeLaPeticion;
  anteriores: CookiesAnteriores;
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
    private readonly conocidos: ConocidosService,
    private readonly intentos: IntentosService,
    private readonly fallosAlEntrar: FallosAlEntrarService,
    private readonly fallosDelCodigo: FallosDelCodigoService,
    private readonly cierreDelCodigo: CierreDelCodigoService,
    private readonly auditoria: AuditoriaRepository,
    private readonly avisos: AvisosDeSeguridadService,
    private readonly prisma: PrismaService,
  ) {}

  async comprobar(
    paso: Paso,
    { codigo, confiar }: Codigo,
    origen: OrigenDeLaPeticion,
    anteriores: CookiesAnteriores,
  ): Promise<AccesoAbierto> {
    const { usuariaId } = paso;
    const { correo } = await this.usuarias.leerPresentacion(usuariaId);
    const conocidoId = await this.conocidos.reconocer(usuariaId, anteriores.conocido);
    const contadores = this.intentos.contadoresDelCodigo({ correo, ip: origen.ip, conocidoId });

    const acceso = await this.intentos.intentar(
      contadores,
      () => this.#abrir({ paso, correo, codigo, confiar, origen, anteriores, contadores }),
      async (haAgotadoLosLibres) => {
        const haLlegadoAlLimite =
          haAgotadoLosLibres || (await this.cierreDelCodigo.estaCerrado(usuariaId));
        await this.fallosDelCodigo.apuntar(usuariaId, haLlegadoAlLimite, origen);
      },
    );
    if (acceso) {
      if (acceso.aviso) this.avisos.avisar(usuariaId, acceso.aviso, origen);
      return acceso;
    }

    await this.pasos.sumarFallo(paso);
    const { peticionId } = origen;
    await this.auditoria.anotar(usuariaId, { accion: 'entrar', resultado: 'fallido', peticionId });
    await this.cierreDelCodigo.exigirAbierto(usuariaId);
    const yaSeHaUsado = await this.segundoFactor.acabaDeUsarse(usuariaId, codigo);
    throw new ErrorDeDominio(yaSeHaUsado ? 'CODIGO_YA_USADO' : 'CODIGO_NO_VALIDO');
  }

  #abrir(entrada: EntradaConCodigo): Promise<AccesoAbierto | undefined> {
    const { paso, correo, codigo, origen, anteriores, contadores } = entrada;
    const { usuariaId } = paso;
    const { ip, navegador, peticionId } = origen;

    return this.prisma.$transaction(async (transaccion) => {
      await this.usuarias.bloquear(usuariaId, transaccion);
      await this.cierreDelCodigo.exigirAbierto(usuariaId, transaccion);
      const medio = await this.segundoFactor.gastar(usuariaId, codigo, peticionId, transaccion);
      if (!medio) {
        await this.cierreDelCodigo.sumarFallo(usuariaId, transaccion);
        return undefined;
      }
      if (!(await this.pasos.gastar(paso, transaccion))) {
        throw new ErrorDeDominio('PASO_CADUCADO');
      }
      const conocido = await this.conocidos.apuntarUso(usuariaId, anteriores.conocido, transaccion);
      const dispositivo = await this.#confiarSiLoPide(entrada, conocido.id, transaccion);
      const sesion = await this.sesiones.abrir(
        usuariaId,
        {
          ip,
          navegador,
          haPasadoElCodigo: true,
          dispositivoId: dispositivo?.id,
          anterior: anteriores.sesion,
        },
        transaccion,
      );
      await this.intentos.olvidar(contadores, transaccion);
      await this.fallosAlEntrar.olvidarLosDespistes(correo, transaccion);
      await this.fallosDelCodigo.olvidar(usuariaId, transaccion);
      await this.auditoria.anotar(
        usuariaId,
        { accion: 'entrar', resultado: 'correcto', peticionId },
        transaccion,
      );
      return {
        sesion,
        dispositivo: dispositivo?.identificador,
        conocido: conocido.identificador,
        aviso: elegirAviso(medio, conocido.esNuevo),
      };
    });
  }

  async #confiarSiLoPide(
    { paso: { usuariaId }, confiar, origen, anteriores }: EntradaConCodigo,
    conocidoId: string,
    transaccion: Transaccion,
  ): Promise<{ id: string; identificador: string } | undefined> {
    if (!confiar) return undefined;
    const { navegador, peticionId } = origen;
    await this.auditoria.anotar(
      usuariaId,
      { accion: 'confiar_en_dispositivo', resultado: 'correcto', peticionId },
      transaccion,
    );
    return this.dispositivos.confiar(
      usuariaId,
      { navegador, anterior: anteriores.dispositivo, conocidoId },
      transaccion,
    );
  }
}

function elegirAviso(medio: MedioDelSegundoFactor, esNuevo: boolean): TipoDeAviso | undefined {
  if (medio === 'recuperacion') return 'codigo_de_recuperacion_usado';
  return esNuevo ? 'dispositivo_nuevo' : undefined;
}
