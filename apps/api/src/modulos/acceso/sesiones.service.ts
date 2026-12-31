import { Injectable } from '@nestjs/common';

import { Reloj } from '../../comun/fechas/reloj.js';
import {
  crearIdentificador,
  resumirIdentificador,
} from '../../infraestructura/cifrado/identificador.js';
import type { Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { MS_DE_LA_SESION, sumarMs } from './duraciones.js';
import { estaCaducada, tocaApuntarElUso } from './reglas/caducidad-de-la-sesion.js';
import { describirDispositivo } from './reglas/describir-dispositivo.js';
import { SesionesRepository } from './sesiones.repository.js';

interface Entrada {
  navegador: string;
  haPasadoElCodigo: boolean;
  anterior: string | undefined;
}

@Injectable()
export class SesionesService {
  constructor(
    private readonly sesiones: SesionesRepository,
    private readonly reloj: Reloj,
  ) {}

  async reconocer(identificador: string) {
    const sesion = await this.sesiones.buscarPorHash(resumirIdentificador(identificador));
    const ahora = this.reloj.ahora();
    if (!sesion || estaCaducada(sesion, ahora)) return undefined;

    const { id, usuariaId } = sesion;
    if (tocaApuntarElUso(sesion, ahora)) await this.sesiones.apuntarUso(usuariaId, id, ahora);
    return { id, usuariaId };
  }

  async abrir(
    usuariaId: string,
    { navegador, haPasadoElCodigo, anterior }: Entrada,
    transaccion: Transaccion,
  ): Promise<string> {
    const identificador = crearIdentificador();
    const ahora = this.reloj.ahora();
    if (anterior) {
      await this.sesiones.borrarPorHash(usuariaId, resumirIdentificador(anterior), transaccion);
    }
    await this.sesiones.borrarCaducadas(usuariaId, ahora, transaccion);
    await this.sesiones.crear(
      usuariaId,
      {
        identificadorHash: resumirIdentificador(identificador),
        dispositivo: describirDispositivo(navegador),
        creadoEn: ahora,
        ultimoUsoEn: ahora,
        verificadaEn: haPasadoElCodigo ? ahora : null,
        caducaEn: sumarMs(ahora, MS_DE_LA_SESION),
      },
      transaccion,
    );
    return identificador;
  }
}
