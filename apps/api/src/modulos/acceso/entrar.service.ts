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

    const alDia = await this.#ponerAlDia(reconocida, contrasena);
    const entrada = alDia && (await this.#abrir(alDia, origen, anteriores, contadores));
    return entrada ?? this.#rechazar(reconocida.usuariaId, origen);
  }

  async #rechazar(
    usuariaId: string | undefined,
    { peticionId }: OrigenDeLaPeticion,
  ): Promise<never> {
    await this.auditoria.anotar(usuariaId, { accion: 'entrar', resultado: 'fallido', peticionId });
    throw new ErrorDeDominio('CREDENCIALES_NO_VALIDAS');
  }

  async #ponerAlDia(cuenta: CuentaActiva, contrasena: string): Promise<CuentaActiva | undefined> {
    if (!this.contrasenas.estaAnticuada(cuenta)) return cuenta;
    const { usuariaId, contrasenaHash } = cuenta;
    const nueva = await this.contrasenas.crear(contrasena);
    if (await this.usuarias.cambiarContrasena(usuariaId, contrasenaHash, nueva)) {
      return { usuariaId, ...nueva };
    }
    const actual = await this.usuarias.leerCuenta(usuariaId);
    return (await this.contrasenas.comprobar(contrasena, actual)) ? actual : undefined;
  }

  #abrir(
    { usuariaId, contrasenaHash }: CuentaActiva,
    origen: OrigenDeLaPeticion,
    anteriores: Anteriores,
    contadores: Contador[],
  ): Promise<Entrada | undefined> {
    return this.prisma.$transaction(async (transaccion) => {
      await this.usuarias.bloquear(usuariaId, transaccion);
      if (!(await this.usuarias.sigueTeniendo(usuariaId, contrasenaHash, transaccion))) {
        return undefined;
      }
      const { dispositivo, sesion: anterior } = anteriores;
      const dispositivoId = await this.dispositivos.reconocer(usuariaId, dispositivo, transaccion);
      if (!dispositivoId) {
        const paso = await this.pasos.empezarConCodigo(usuariaId, transaccion);
        return { siguiente: 'codigo', paso };
      }
      const { ip, navegador, peticionId } = origen;
      const sesion = await this.sesiones.abrir(
        usuariaId,
        { ip, navegador, haPasadoElCodigo: false, dispositivoId, anterior },
        transaccion,
      );
      await this.intentos.olvidar(contadores, transaccion);
      await this.auditoria.anotar(
        usuariaId,
        { accion: 'entrar', resultado: 'correcto', peticionId },
        transaccion,
      );
      return { siguiente: 'oficina', sesion };
    });
  }
}
