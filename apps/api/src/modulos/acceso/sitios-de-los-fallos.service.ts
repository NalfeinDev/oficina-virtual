import { Injectable } from '@nestjs/common';

import { Reloj } from '../../comun/fechas/reloj.js';
import { describirSitio } from '../../infraestructura/sitios/sitio.js';
import { SitiosService } from '../../infraestructura/sitios/sitios.service.js';

const MS_POR_HORA = 60 * 60 * 1000;
const MS_QUE_CUENTAN = {
  varios_fallos: 24 * MS_POR_HORA,
  contrasena_conocida: MS_POR_HORA,
} as const;

type AvisoDeFallos = keyof typeof MS_QUE_CUENTAN;

interface FalloConSitio {
  aviso: AvisoDeFallos;
  sitio: string;
  en: Date;
}

@Injectable()
export class SitiosDeLosFallosService {
  readonly #porUsuaria = new Map<string, FalloConSitio[]>();

  constructor(
    private readonly sitios: SitiosService,
    private readonly reloj: Reloj,
  ) {}

  apuntar(usuariaId: string, aviso: AvisoDeFallos, ip: string): void {
    const sitio = this.sitios.localizar(ip);
    if (!sitio) return;
    const fallo = { aviso, sitio: describirSitio(sitio), en: this.reloj.ahora() };
    this.#porUsuaria.set(usuariaId, [...this.#leerRecientes(usuariaId), fallo]);
  }

  contar(usuariaId: string, aviso: AvisoDeFallos): number {
    const propios = this.#leerRecientes(usuariaId).filter((fallo) => fallo.aviso === aviso);
    return new Set(propios.map(({ sitio }) => sitio)).size;
  }

  olvidar(usuariaId: string): void {
    this.#porUsuaria.delete(usuariaId);
  }

  #leerRecientes(usuariaId: string): FalloConSitio[] {
    const ahora = this.reloj.ahora().getTime();
    return (this.#porUsuaria.get(usuariaId) ?? []).filter(
      ({ aviso, en }) => ahora - en.getTime() < MS_QUE_CUENTAN[aviso],
    );
  }
}
