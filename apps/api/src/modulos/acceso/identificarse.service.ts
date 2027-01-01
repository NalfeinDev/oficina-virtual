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
import { type CuentaConDatos, UsuariasRepository } from './usuarias.repository.js';

const CODIGO_IMPOSIBLE = 'x';

type MotivoDelRechazo = 'IDENTIFICACION_NO_VALIDA' | 'CODIGO_YA_USADO';

type Resultado = 'correcto' | 'fallido';

interface Fallo {
  motivo: MotivoDelRechazo;
  eraElUltimo: boolean;
}

interface IntentoFallido {
  cuenta: CuentaConDatos;
  codigo: string;
  esBuenaLaContrasena: boolean;
  origen: OrigenDeLaPeticion;
}

interface Identificacion {
  codigo: string;
  esBuenaLaContrasena: boolean;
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
    const { id, usuariaId } = sesion;
    const { peticionId } = origen;
    const cuenta = await this.usuarias.leerCuenta(usuariaId);
    const contadores = this.intentos.contadoresPropios('identificacion', id);
    let esBuenaLaContrasena = false;
    let fallo: Fallo = { motivo: 'IDENTIFICACION_NO_VALIDA', eraElUltimo: false };

    const medio = await this.intentos.intentar(
      contadores,
      async () => {
        esBuenaLaContrasena = await this.contrasenas.comprobar(contrasena, cuenta, {
          ip: origen.ip,
          cola: 'reconocidos',
        });
        return this.#gastarCodigo(sesion, { codigo, esBuenaLaContrasena, contadores, peticionId });
      },
      async (eraElUltimo) => {
        const motivo = await this.#apuntarFallo({ cuenta, codigo, esBuenaLaContrasena, origen });
        fallo = { motivo, eraElUltimo };
      },
    );
    if (!medio) await this.#rechazar(sesion, fallo, peticionId);
    if (medio === 'recuperacion') {
      this.avisos.avisar(usuariaId, 'codigo_de_recuperacion_usado', origen);
    }
  }

  async #apuntarFallo({
    cuenta: { correo, usuariaId },
    codigo,
    esBuenaLaContrasena,
    origen,
  }: IntentoFallido): Promise<MotivoDelRechazo> {
    const acabaDeUsarse = await this.segundoFactor.acabaDeUsarse(usuariaId, codigo);
    const haLlegadoAlLimite = await this.cierreDelCodigo.estaCerrado(usuariaId);
    if (!esBuenaLaContrasena) {
      await this.fallosAlEntrar.apuntar({ correo, usuariaId }, origen);
      return 'IDENTIFICACION_NO_VALIDA';
    }
    await this.fallosDelCodigo.apuntar(usuariaId, haLlegadoAlLimite, origen);
    return acabaDeUsarse ? 'CODIGO_YA_USADO' : 'IDENTIFICACION_NO_VALIDA';
  }

  #gastarCodigo(
    { id, usuariaId }: SesionReconocida,
    { codigo, esBuenaLaContrasena, contadores, peticionId }: Identificacion,
  ): Promise<MedioDelSegundoFactor | undefined> {
    return this.prisma.$transaction(async (transaccion) => {
      await this.usuarias.bloquear(usuariaId, transaccion);
      if (await this.cierreDelCodigo.estaCerrado(usuariaId, transaccion)) return undefined;
      const probado = esBuenaLaContrasena ? codigo : CODIGO_IMPOSIBLE.repeat(codigo.length);
      const medio = await this.segundoFactor.gastar(usuariaId, probado, peticionId, transaccion);
      if (!medio) {
        await this.cierreDelCodigo.sumarFallo(usuariaId, transaccion, esBuenaLaContrasena ? 1 : 0);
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

  async #rechazar(
    { id, usuariaId }: SesionReconocida,
    { motivo, eraElUltimo }: Fallo,
    peticionId: string,
  ): Promise<never> {
    await this.prisma.$transaction(async (transaccion) => {
      const anotar = (accion: 'identificar_de_nuevo' | 'cerrar_sesion', resultado: Resultado) =>
        this.auditoria.anotar(usuariaId, { accion, resultado, peticionId }, transaccion);
      await anotar('identificar_de_nuevo', 'fallido');
      if (!eraElUltimo) return;
      await this.sesiones.borrar(usuariaId, id, transaccion);
      await anotar('cerrar_sesion', 'correcto');
    });
    if (eraElUltimo) throw new ErrorDeDominio('SESION_CERRADA');
    await this.cierreDelCodigo.exigirAbierto(usuariaId);
    throw new ErrorDeDominio(motivo);
  }
}
