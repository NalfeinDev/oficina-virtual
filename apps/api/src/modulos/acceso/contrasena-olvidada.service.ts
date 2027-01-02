import { Inject, Injectable } from '@nestjs/common';
import type { Restablecer } from '@oficina/contratos/acceso/cuenta';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import type { Carta } from '../../infraestructura/correo-saliente/correo-saliente.js';
import { EnviosService } from '../../infraestructura/correo-saliente/envios.service.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import { FallosAlEntrarService } from './fallos-al-entrar.service.js';
import { CierreService } from './cierre.service.js';
import { CierreDelCodigoService } from './cierre-del-codigo.service.js';
import { ConocidosService } from './conocidos.service.js';
import { ContrasenaNuevaService } from './contrasena-nueva.service.js';
import { ContrasenasService } from './contrasenas.service.js';
import { CuposService } from './cupos.service.js';
import { EnlacesService, type EnlaceVivo } from './enlaces.service.js';
import type { Contador } from './intentos.repository.js';
import { IntentosService } from './intentos.service.js';
import { escribirCartaDeRecuperar } from './reglas/carta-de-aviso.js';
import type { ContrasenaGuardada } from './reglas/cuenta-activa.js';
import { type MedioDelSegundoFactor, SegundoFactorService } from './segundo-factor.service.js';
import { UsuariasRepository } from './usuarias.repository.js';

interface Restablecida {
  medio: MedioDelSegundoFactor;
  conocido: string;
}

interface Restablecimiento {
  enlace: EnlaceVivo;
  codigo: string;
  nueva: ContrasenaGuardada;
  contadores: Contador[];
  peticionId: string;
}

@Injectable()
export class ContrasenaOlvidadaService {
  constructor(
    private readonly cupos: CuposService,
    private readonly intentos: IntentosService,
    private readonly usuarias: UsuariasRepository,
    private readonly conocidos: ConocidosService,
    private readonly enlaces: EnlacesService,
    private readonly contrasenas: ContrasenasService,
    private readonly contrasenaNueva: ContrasenaNuevaService,
    private readonly segundoFactor: SegundoFactorService,
    private readonly cierre: CierreService,
    private readonly cierreDelCodigo: CierreDelCodigoService,
    private readonly auditoria: AuditoriaRepository,
    private readonly avisos: AvisosDeSeguridadService,
    private readonly fallosAlEntrar: FallosAlEntrarService,
    private readonly envios: EnviosService,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  async pedirEnlace(
    correo: string,
    { ip, peticionId }: OrigenDeLaPeticion,
    conocido: string | undefined,
  ): Promise<void> {
    const cuenta = await this.usuarias.buscarActiva(correo);
    const conocidoId = await this.conocidos.reconocer(cuenta?.usuariaId, conocido);
    await this.cupos.gastarDeRecuperacion({ correo, ip, conocidoId });
    const anotar = (resultado: 'correcto' | 'fallido') =>
      this.auditoria.anotar(cuenta?.usuariaId, {
        accion: 'recuperar_contrasena',
        resultado,
        peticionId,
      });

    await anotar(cuenta ? 'correcto' : 'fallido');
    if (!cuenta) return;
    this.envios.encargar(
      () => this.#prepararCarta(cuenta.usuariaId, correo),
      () => anotar('fallido'),
    );
  }

  async comprobarEnlace(secreto: string, { ip }: OrigenDeLaPeticion): Promise<void> {
    await this.#exigirEnlace(secreto, ip);
  }

  async restablecer(
    { secreto, codigo, contrasena }: Restablecer,
    origen: OrigenDeLaPeticion,
  ): Promise<string> {
    const { ip, peticionId } = origen;
    const enlace = await this.#exigirEnlace(secreto, ip);
    const { usuariaId } = enlace;
    const datos = await this.usuarias.leerPresentacion(usuariaId);
    await this.contrasenaNueva.exigirQueSeaSegura(contrasena, datos);
    const nueva = await this.contrasenas.crear(contrasena, { ip, cola: 'reconocidos' });
    const propios = this.intentos.contadoresPropios('restablecer', usuariaId);
    const contadores = [
      ...propios,
      ...this.intentos.contadoresDelCodigo({ correo: datos.correo, ip, conocidoId: undefined }),
    ];

    const restablecida = await this.intentos.intentar(
      propios,
      () => this.#guardar({ enlace, codigo, nueva, contadores, peticionId }),
      () => this.fallosAlEntrar.apuntar({ correo: datos.correo, usuariaId }, origen),
    );
    if (!restablecida) return this.#rechazar(usuariaId, peticionId);
    this.avisos.avisar(usuariaId, 'contrasena_cambiada', origen);
    if (restablecida.medio === 'recuperacion') {
      this.avisos.avisar(usuariaId, 'codigo_de_recuperacion_usado', origen);
    }
    return restablecida.conocido;
  }

  async #exigirEnlace(secreto: string, ip: string): Promise<EnlaceVivo> {
    const enlace = await this.intentos.intentar(this.intentos.contadoresDeLaIp(ip), () =>
      this.enlaces.reconocer(secreto, 'recuperar_contrasena'),
    );
    if (!enlace) throw new ErrorDeDominio('ENLACE_NO_VALIDO');
    return enlace;
  }

  async #prepararCarta(usuariaId: string, correo: string): Promise<Carta> {
    const secreto = await this.prisma.$transaction((transaccion) =>
      this.enlaces.crear(usuariaId, 'recuperar_contrasena', transaccion),
    );
    const direccion = `${this.entorno.ORIGEN_PUBLICO}/restablecer#${secreto}`;
    return { para: correo, ...escribirCartaDeRecuperar(direccion, this.reloj.ahora()) };
  }

  #guardar(datos: Restablecimiento): Promise<Restablecida | undefined> {
    const { enlace, codigo, peticionId } = datos;
    return this.prisma.$transaction(async (transaccion) => {
      await this.usuarias.bloquear(enlace.usuariaId, transaccion);
      const medio = await this.segundoFactor.gastar(
        enlace.usuariaId,
        codigo,
        peticionId,
        transaccion,
      );
      if (!medio) return undefined;
      await this.#cambiarYCerrarTodo(datos, transaccion);
      return { medio, conocido: await this.cierre.volverAConocer(enlace.usuariaId, transaccion) };
    });
  }

  async #cambiarYCerrarTodo(
    { enlace: { id, usuariaId }, nueva, contadores, peticionId }: Restablecimiento,
    transaccion: Transaccion,
  ): Promise<void> {
    if (!(await this.enlaces.gastar(usuariaId, id, transaccion))) {
      throw new ErrorDeDominio('ENLACE_NO_VALIDO');
    }
    await this.usuarias.guardarCredenciales(usuariaId, nueva, transaccion);
    await this.cierreDelCodigo.abrir(usuariaId, transaccion);
    await this.cierre.cerrarTodo(usuariaId, transaccion);
    await this.intentos.olvidar(contadores, transaccion);
    await this.auditoria.anotar(
      usuariaId,
      { accion: 'cambiar_contrasena', resultado: 'correcto', peticionId },
      transaccion,
    );
  }

  async #rechazar(usuariaId: string, peticionId: string): Promise<never> {
    await this.auditoria.anotar(usuariaId, {
      accion: 'cambiar_contrasena',
      resultado: 'fallido',
      peticionId,
    });
    throw new ErrorDeDominio('CODIGO_NO_VALIDO');
  }
}
