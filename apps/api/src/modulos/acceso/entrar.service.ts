import { Injectable } from '@nestjs/common';
import type { Entrar } from '@oficina/contratos/acceso/entrar';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { CierreDelCodigoService } from './cierre-del-codigo.service.js';
import type { CookiesAnteriores } from './codigo.service.js';
import { ConocidosService } from './conocidos.service.js';
import { ContrasenasService, type QuienEspera } from './contrasenas.service.js';
import { DispositivosService } from './dispositivos.service.js';
import { FallosAlEntrarService } from './fallos-al-entrar.service.js';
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
    private readonly conocidos: ConocidosService,
    private readonly pasos: PasosService,
    private readonly sesiones: SesionesService,
    private readonly cierreDelCodigo: CierreDelCodigoService,
    private readonly auditoria: AuditoriaRepository,
    private readonly fallosAlEntrar: FallosAlEntrarService,
    private readonly prisma: PrismaService,
  ) {}

  async entrar(
    { correo, contrasena }: Entrar,
    origen: OrigenDeLaPeticion,
    anteriores: CookiesAnteriores,
  ): Promise<Entrada> {
    const cuenta = await this.usuarias.buscarActiva(correo);
    const navegador = await this.#reconocerNavegador(cuenta?.usuariaId, anteriores);
    const { ip } = origen;
    const contadores = this.intentos.contadoresDeLaContrasena({ correo, ip, ...navegador });
    const esDeElla = navegador.dispositivoId ?? navegador.conocidoId;
    const quien: QuienEspera = { ip, cola: esDeElla ? 'reconocidos' : 'desconocidos' };

    const reconocida = await this.intentos.intentar(
      contadores,
      async () =>
        (await this.contrasenas.comprobar(contrasena, cuenta, quien)) ? cuenta : undefined,
      () => this.fallosAlEntrar.apuntar({ correo, usuariaId: cuenta?.usuariaId }, origen),
    );
    if (!reconocida) return this.#rechazar(cuenta?.usuariaId, origen);

    const alDia = await this.#ponerAlDia(reconocida, contrasena, quien);
    const entrada = alDia && (await this.#abrir(alDia, origen, anteriores, contadores));
    return entrada ?? this.#rechazar(reconocida.usuariaId, origen);
  }

  async #reconocerNavegador(
    usuariaId: string | undefined,
    { dispositivo, conocido }: CookiesAnteriores,
  ) {
    const [dispositivoId, conocidoId] = await Promise.all([
      this.dispositivos.reconocer(usuariaId, dispositivo),
      this.conocidos.reconocer(usuariaId, conocido),
    ]);
    return { dispositivoId, conocidoId };
  }

  async #rechazar(
    usuariaId: string | undefined,
    { peticionId }: OrigenDeLaPeticion,
  ): Promise<never> {
    await this.auditoria.anotar(usuariaId, { accion: 'entrar', resultado: 'fallido', peticionId });
    throw new ErrorDeDominio('CREDENCIALES_NO_VALIDAS');
  }

  async #ponerAlDia(
    cuenta: CuentaActiva,
    contrasena: string,
    quien: QuienEspera,
  ): Promise<CuentaActiva | undefined> {
    if (!this.contrasenas.estaAnticuada(cuenta)) return cuenta;
    const { usuariaId, contrasenaHash } = cuenta;
    const nueva = await this.contrasenas.crear(contrasena, quien);
    if (await this.usuarias.cambiarContrasena(usuariaId, contrasenaHash, nueva)) {
      return { usuariaId, ...nueva };
    }
    const actual = await this.usuarias.leerCuenta(usuariaId);
    return (await this.contrasenas.comprobar(contrasena, actual, quien)) ? actual : undefined;
  }

  #abrir(
    { usuariaId, contrasenaHash }: CuentaActiva,
    origen: OrigenDeLaPeticion,
    anteriores: CookiesAnteriores,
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
        await this.cierreDelCodigo.exigirAbierto(usuariaId, transaccion);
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
