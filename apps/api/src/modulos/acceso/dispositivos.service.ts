import { Injectable } from '@nestjs/common';

import { Reloj } from '../../comun/fechas/reloj.js';
import {
  crearIdentificador,
  resumirIdentificador,
} from '../../infraestructura/cifrado/identificador.js';
import type { Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { DispositivosRepository } from './dispositivos.repository.js';
import { MS_DE_LA_CONFIANZA, sumarMs } from './duraciones.js';
import { describirDispositivo } from './reglas/describir-dispositivo.js';

@Injectable()
export class DispositivosService {
  constructor(
    private readonly dispositivos: DispositivosRepository,
    private readonly reloj: Reloj,
  ) {}

  async reconocer(
    usuariaId: string,
    identificador: string | undefined,
    transaccion?: Transaccion,
  ): Promise<string | undefined> {
    if (!identificador) return undefined;
    const dispositivo = await this.dispositivos.buscarVigente(
      usuariaId,
      resumirIdentificador(identificador),
      this.reloj.ahora(),
      transaccion,
    );
    return dispositivo?.id;
  }

  async confiar(
    usuariaId: string,
    { navegador, anterior }: { navegador: string; anterior: string | undefined },
    transaccion: Transaccion,
  ): Promise<string> {
    const identificador = crearIdentificador();
    const ahora = this.reloj.ahora();
    if (anterior) {
      await this.dispositivos.borrarPorHash(usuariaId, resumirIdentificador(anterior), transaccion);
    }
    await this.dispositivos.borrarCaducados(usuariaId, ahora, transaccion);
    await this.dispositivos.crear(
      usuariaId,
      {
        identificadorHash: resumirIdentificador(identificador),
        nombre: describirDispositivo(navegador),
        creadoEn: ahora,
        caducaEn: sumarMs(ahora, MS_DE_LA_CONFIANZA),
      },
      transaccion,
    );
    return identificador;
  }
}
