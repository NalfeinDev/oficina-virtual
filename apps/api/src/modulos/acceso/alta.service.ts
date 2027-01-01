import { Inject, Injectable } from '@nestjs/common';
import type { AltaAbierta } from '@oficina/contratos/acceso/alta';
import type { SecretoNuevo } from '@oficina/contratos/acceso/segundo-factor';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import { CierreService } from './cierre.service.js';
import { CierreDelCodigoService } from './cierre-del-codigo.service.js';
import { ConocidosService } from './conocidos.service.js';
import { ContrasenaNuevaService } from './contrasena-nueva.service.js';
import { ContrasenasService } from './contrasenas.service.js';
import type { Paso } from './decoradores/paso.js';
import { EnlacesService } from './enlaces.service.js';
import { IntentosService } from './intentos.service.js';
import { PasosRepository } from './pasos.repository.js';
import { PasosService } from './pasos.service.js';
import { RecuperacionService } from './recuperacion.service.js';
import { type AltaPreparada, leerAltaPreparada } from './reglas/alta-preparada.js';
import {
  guardarSecretoTotp,
  leerSecretoTotp,
  lugarEnElPaso,
  lugarEnLaCuenta,
} from './reglas/secreto-totp.js';
import { buscarIntervalo, crearSecretoTotp, presentarSecretoTotp } from './reglas/totp.js';
import { SesionesService } from './sesiones.service.js';
import { UsuariasRepository } from './usuarias.repository.js';

interface AltaTerminada {
  sesion: string;
  seHaRehecho: boolean;
  conocido: string;
  codigos: string[];
}

interface FinalDelAlta {
  paso: Paso;
  alta: AltaPreparada;
  secreto: string;
  intervalo: bigint;
  origen: OrigenDeLaPeticion;
}

@Injectable()
export class AltaService {
  constructor(
    private readonly enlaces: EnlacesService,
    private readonly pasos: PasosService,
    private readonly contenidoDelPaso: PasosRepository,
    private readonly usuarias: UsuariasRepository,
    private readonly contrasenas: ContrasenasService,
    private readonly contrasenaNueva: ContrasenaNuevaService,
    private readonly recuperacion: RecuperacionService,
    private readonly sesiones: SesionesService,
    private readonly conocidos: ConocidosService,
    private readonly cierre: CierreService,
    private readonly intentos: IntentosService,
    private readonly cierreDelCodigo: CierreDelCodigoService,
    private readonly auditoria: AuditoriaRepository,
    private readonly avisos: AvisosDeSeguridadService,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  async abrir(
    secreto: string,
    { ip }: OrigenDeLaPeticion,
  ): Promise<{ paso: string; datos: AltaAbierta }> {
    const enlace = await this.intentos.intentar(this.intentos.contadoresDeLaIp(ip), () =>
      this.enlaces.reconocer(secreto, 'alta'),
    );
    if (!enlace) throw new ErrorDeDominio('ENLACE_NO_VALIDO');

    const { nombre, correo } = await this.usuarias.leerPresentacion(enlace.usuariaId);
    return { paso: await this.pasos.empezarAlta(enlace), datos: { nombre, correo } };
  }

  async elegirContrasena(
    paso: Paso,
    contrasena: string,
    origen: OrigenDeLaPeticion,
  ): Promise<SecretoNuevo> {
    const { nombre, correo } = await this.usuarias.leerPresentacion(paso.usuariaId);
    try {
      await this.contrasenaNueva.exigirQueSeaSegura(contrasena, { nombre, correo });
    } catch (error) {
      await this.contenidoDelPaso.sumarFallo(paso);
      throw error;
    }

    const guardada = await this.contrasenas.crear(contrasena, {
      ip: origen.ip,
      cola: 'reconocidos',
    });
    const secreto = crearSecretoTotp();
    await this.contenidoDelPaso.guardarCredenciales(paso, {
      ...guardada,
      totpCifrado: guardarSecretoTotp(lugarEnElPaso(paso), secreto, this.entorno.CLAVES_DE_CIFRADO),
    });
    return presentarSecretoTotp(secreto, correo, this.entorno.ORIGEN_PUBLICO);
  }

  async terminar(paso: Paso, codigo: string, origen: OrigenDeLaPeticion): Promise<AltaTerminada> {
    const alta = leerAltaPreparada(await this.contenidoDelPaso.leerContenido(paso));
    if (!alta) throw new ErrorDeDominio('PETICION_NO_VALIDA');

    const secreto = leerSecretoTotp(
      lugarEnElPaso(paso),
      alta.totpCifrado,
      this.entorno.CLAVES_DE_CIFRADO,
    );
    const intervalo = buscarIntervalo(
      { codigo, secreto, ultimoIntervalo: null },
      this.reloj.ahora(),
    );
    if (intervalo === undefined) return this.#rechazarCodigo(paso, origen);
    const terminada = await this.prisma.$transaction((transaccion) =>
      this.#guardar({ paso, alta, secreto, intervalo, origen }, transaccion),
    );
    this.avisos.avisar(paso.usuariaId, terminada.seHaRehecho ? 'cuenta_rehecha' : 'cuenta_lista');
    return terminada;
  }

  async #rechazarCodigo(paso: Paso, { peticionId }: OrigenDeLaPeticion): Promise<never> {
    await this.contenidoDelPaso.sumarFallo(paso);
    await this.auditoria.anotar(paso.usuariaId, {
      accion: 'alta',
      resultado: 'fallido',
      peticionId,
    });
    throw new ErrorDeDominio('CODIGO_NO_VALIDO');
  }

  async #guardar(
    { paso: { usuariaId }, alta, secreto, intervalo, origen }: FinalDelAlta,
    transaccion: Transaccion,
  ): Promise<AltaTerminada> {
    await this.usuarias.bloquear(usuariaId, transaccion);
    if (!(await this.enlaces.gastar(usuariaId, alta.enlaceId, transaccion))) {
      throw new ErrorDeDominio('ENLACE_NO_VALIDO');
    }
    const seHaRehecho = await this.usuarias.estaActiva(usuariaId, transaccion);
    await this.cierreDelCodigo.abrir(usuariaId, transaccion);
    await this.cierre.cerrarTodo(usuariaId, transaccion);
    await this.usuarias.guardarCredenciales(
      usuariaId,
      {
        contrasenaHash: alta.contrasenaHash,
        pimientaVersion: alta.pimientaVersion,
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
    const codigos = await this.recuperacion.renovar(usuariaId, transaccion);
    const { ip, navegador, peticionId } = origen;
    const sesion = await this.sesiones.abrir(
      usuariaId,
      { ip, navegador, haPasadoElCodigo: true, anterior: undefined },
      transaccion,
    );
    await this.auditoria.anotar(
      usuariaId,
      { accion: 'alta', resultado: 'correcto', peticionId },
      transaccion,
    );
    const { identificador: conocido } = await this.conocidos.apuntarUso(
      usuariaId,
      undefined,
      transaccion,
    );
    return { sesion, seHaRehecho, conocido, codigos };
  }
}
