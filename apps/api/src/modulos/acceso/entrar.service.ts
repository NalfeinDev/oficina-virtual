import { Injectable } from '@nestjs/common';
import type { Entrar, ResultadoDeEntrar } from '@oficina/contratos/acceso/entrar';

import type { OrigenDeLaPeticion } from '../../comun/decoradores/origen-de-la-peticion.js';
import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { ContrasenasService } from './contrasenas.service.js';
import { IntentosService } from './intentos.service.js';
import type { CuentaActiva } from './reglas/cuenta-activa.js';
import { UsuariasRepository } from './usuarias.repository.js';

@Injectable()
export class EntrarService {
  constructor(
    private readonly usuarias: UsuariasRepository,
    private readonly contrasenas: ContrasenasService,
    private readonly intentos: IntentosService,
    private readonly auditoria: AuditoriaRepository,
  ) {}

  async entrar(
    { correo, contrasena }: Entrar,
    { ip, peticionId }: OrigenDeLaPeticion,
  ): Promise<ResultadoDeEntrar> {
    const cuenta = await this.usuarias.buscarActiva(correo);
    const reconocida = await this.intentos.intentar(
      this.intentos.contadoresDe(correo, ip),
      async () => ((await this.contrasenas.comprobar(contrasena, cuenta)) ? cuenta : undefined),
    );
    if (!reconocida) {
      await this.auditoria.anotar(cuenta?.usuariaId, {
        accion: 'entrar',
        resultado: 'fallido',
        peticionId,
      });
      throw new ErrorDeDominio('CREDENCIALES_NO_VALIDAS');
    }
    await this.#renovarSiEstaAnticuada(reconocida, contrasena);
    return { siguiente: 'codigo' };
  }

  async #renovarSiEstaAnticuada(cuenta: CuentaActiva, contrasena: string): Promise<void> {
    if (!this.contrasenas.estaAnticuada(cuenta)) return;
    const nueva = await this.contrasenas.crear(contrasena);
    await this.usuarias.renovarHash(cuenta.usuariaId, cuenta.contrasenaHash, nueva);
  }
}
