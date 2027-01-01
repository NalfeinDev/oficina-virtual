import { Inject, Injectable } from '@nestjs/common';
import type { SecretoNuevo } from '@oficina/contratos/acceso/segundo-factor';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import { CierreService, type NavegadorQueSigue } from './cierre.service.js';
import type { Paso } from './decoradores/paso.js';
import type { SesionReconocida } from './decoradores/sesion.js';
import { PasosRepository } from './pasos.repository.js';
import { PasosService } from './pasos.service.js';
import { RecuperacionService } from './recuperacion.service.js';
import {
  guardarSecretoTotp,
  leerSecretoTotp,
  lugarEnElPaso,
  lugarEnLaCuenta,
} from './reglas/secreto-totp.js';
import { buscarIntervalo, crearSecretoTotp, presentarSecretoTotp } from './reglas/totp.js';
import { UsuariasRepository } from './usuarias.repository.js';

interface SegundoFactorCambiado extends NavegadorQueSigue {
  codigos: string[];
}

@Injectable()
export class CambiarSegundoFactorService {
  constructor(
    private readonly pasos: PasosService,
    private readonly contenidoDelPaso: PasosRepository,
    private readonly usuarias: UsuariasRepository,
    private readonly recuperacion: RecuperacionService,
    private readonly cierre: CierreService,
    private readonly auditoria: AuditoriaRepository,
    private readonly avisos: AvisosDeSeguridadService,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  async empezar(usuariaId: string): Promise<{ paso: string; secretoNuevo: SecretoNuevo }> {
    const { correo } = await this.usuarias.leerPresentacion(usuariaId);
    const { identificador, paso } = await this.pasos.empezarCambioDeSegundoFactor(usuariaId);
    const secreto = crearSecretoTotp();
    await this.contenidoDelPaso.guardarSecreto(
      paso,
      guardarSecretoTotp(lugarEnElPaso(paso), secreto, this.entorno.CLAVES_DE_CIFRADO),
    );
    return {
      paso: identificador,
      secretoNuevo: presentarSecretoTotp(secreto, correo, this.entorno.ORIGEN_PUBLICO),
    };
  }

  async confirmar(
    sesion: SesionReconocida,
    identificadorDelPaso: string | undefined,
    codigo: string,
    origen: OrigenDeLaPeticion,
  ): Promise<SegundoFactorCambiado> {
    const { peticionId } = origen;
    const { usuariaId } = sesion;
    const { paso, secreto } = await this.#leerCambio(usuariaId, identificadorDelPaso);
    const intervalo = buscarIntervalo(
      { codigo, secreto, ultimoIntervalo: null },
      this.reloj.ahora(),
    );
    if (intervalo === undefined) return this.#rechazar(paso, peticionId);

    const cambiado = await this.prisma.$transaction(async (transaccion) => {
      await this.usuarias.bloquear(usuariaId, transaccion);
      if (!(await this.contenidoDelPaso.gastar(paso, transaccion))) {
        throw new ErrorDeDominio('CAMBIO_CADUCADO');
      }
      await this.usuarias.guardarCredenciales(
        usuariaId,
        {
          totpCifrado: guardarSecretoTotp(
            lugarEnLaCuenta(usuariaId),
            secreto,
            this.entorno.CLAVES_DE_CIFRADO,
          ),
          totpActivadoEn: this.reloj.ahora(),
          totpUltimoIntervalo: intervalo,
        },
        transaccion,
      );
      await this.auditoria.anotar(
        usuariaId,
        { accion: 'cambiar_segundo_factor', resultado: 'correcto', peticionId },
        transaccion,
      );
      const codigos = await this.recuperacion.renovar(usuariaId, transaccion);
      return { codigos, ...(await this.cierre.cerrarLoDemas(sesion, transaccion)) };
    });
    this.avisos.avisar(usuariaId, 'segundo_factor_cambiado', origen);
    return cambiado;
  }

  async #leerCambio(
    usuariaId: string,
    identificador: string | undefined,
  ): Promise<{ paso: Paso; secreto: string }> {
    const paso = identificador && (await this.pasos.reconocer(identificador, 'cambio_totp'));
    if (!paso || paso.usuariaId !== usuariaId) throw new ErrorDeDominio('CAMBIO_CADUCADO');
    const { totpCifrado } = await this.contenidoDelPaso.leerContenido(paso);
    if (!totpCifrado) throw new ErrorDeDominio('CAMBIO_CADUCADO');
    const secreto = leerSecretoTotp(
      lugarEnElPaso(paso),
      totpCifrado,
      this.entorno.CLAVES_DE_CIFRADO,
    );
    return { paso, secreto };
  }

  async #rechazar(paso: Paso, peticionId: string): Promise<never> {
    await this.contenidoDelPaso.sumarFallo(paso);
    await this.auditoria.anotar(paso.usuariaId, {
      accion: 'cambiar_segundo_factor',
      resultado: 'fallido',
      peticionId,
    });
    throw new ErrorDeDominio('CODIGO_NO_VALIDO');
  }
}
