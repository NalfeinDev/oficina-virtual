import { Injectable } from '@nestjs/common';
import type { Entrar } from '@oficina/contratos/acceso/entrar';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import type { Anteriores } from './codigo.service.js';
import { ContrasenasService } from './contrasenas.service.js';
import { DispositivosService } from './dispositivos.service.js';
import type { Contador } from './intentos.repository.js';
import { IntentosService } from './intentos.service.js';
import { PasosService } from './pasos.service.js';
import type { CuentaActiva } from './reglas/cuenta-activa.js';
import { SesionesService } from './sesiones.service.js';
import { UsuariasRepository } from './usuarias.repository.js';

type Entrada = { siguiente: 'codigo'; paso: string } | { siguiente: 'oficina'; sesion: string };

@Injectable()
export class EntrarService {
  constructor(
    private readonly usuarias: UsuariasRepository,
    private readonly contrasenas: ContrasenasService,
    private readonly intentos: IntentosService,
    private readonly dispositivos: DispositivosService,
    private readonly pasos: PasosService,
    private readonly sesiones: SesionesService,
    private readonly auditoria: AuditoriaRepository,
    private readonly avisos: AvisosDeSeguridadService,
    private readonly prisma: PrismaService,
  ) {}

  async entrar(
    { correo, contrasena }: Entrar,
    origen: OrigenDeLaPeticion,
    anteriores: Anteriores,
  ): Promise<Entrada> {
    const cuenta = await this.usuarias.buscarActiva(correo);
    const dispositivoId =
      cuenta && (await this.dispositivos.reconocer(cuenta.usuariaId, anteriores.dispositivo));
    const contadores = dispositivoId
      ? this.intentos.contadoresDelDispositivo(dispositivoId)
      : this.intentos.contadoresDe(correo, origen.ip);

    const reconocida = await this.intentos.intentar(
      contadores,
      async () => ((await this.contrasenas.comprobar(contrasena, cuenta)) ? cuenta : undefined),
      (haAgotadoLosLibres) => {
        if (cuenta && haAgotadoLosLibres) this.avisos.avisar(cuenta.usuariaId, 'varios_fallos');
      },
    );
    if (!reconocida) return this.#rechazar(cuenta?.usuariaId, origen);

    await this.#renovarSiEstaAnticuada(reconocida, contrasena);
    const { usuariaId } = reconocida;
    const sesion = await this.#abrirSiHayConfianza(usuariaId, origen, anteriores, contadores);
    if (sesion) return { siguiente: 'oficina', sesion };
    return { siguiente: 'codigo', paso: await this.pasos.empezarConCodigo(usuariaId) };
  }

  async #rechazar(
    usuariaId: string | undefined,
    { peticionId }: OrigenDeLaPeticion,
  ): Promise<never> {
    await this.auditoria.anotar(usuariaId, { accion: 'entrar', resultado: 'fallido', peticionId });
    throw new ErrorDeDominio('CREDENCIALES_NO_VALIDAS');
  }

  async #renovarSiEstaAnticuada(cuenta: CuentaActiva, contrasena: string): Promise<void> {
    if (!this.contrasenas.estaAnticuada(cuenta)) return;
    const nueva = await this.contrasenas.crear(contrasena);
    await this.usuarias.cambiarContrasena(cuenta.usuariaId, cuenta.contrasenaHash, nueva);
  }

  #abrirSiHayConfianza(
    usuariaId: string,
    { navegador, peticionId }: OrigenDeLaPeticion,
    { sesion: anterior, dispositivo }: Anteriores,
    contadores: Contador[],
  ): Promise<string | undefined> {
    return this.prisma.$transaction(async (transaccion) => {
      const sigueSiendoDeConfianza = await this.dispositivos.reconocer(
        usuariaId,
        dispositivo,
        transaccion,
      );
      if (!sigueSiendoDeConfianza) return undefined;

      const sesion = await this.sesiones.abrir(
        usuariaId,
        { navegador, haPasadoElCodigo: false, anterior },
        transaccion,
      );
      await this.intentos.olvidar(contadores, transaccion);
      await this.auditoria.anotar(
        usuariaId,
        { accion: 'entrar', resultado: 'correcto', peticionId },
        transaccion,
      );
      return sesion;
    });
  }
}
