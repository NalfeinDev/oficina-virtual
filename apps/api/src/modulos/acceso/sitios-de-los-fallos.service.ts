import { Injectable } from '@nestjs/common';

import { Reloj } from '../../comun/fechas/reloj.js';
import { describirSitio } from '../../infraestructura/sitios/sitio.js';
import { SitiosService } from '../../infraestructura/sitios/sitios.service.js';

export const MAXIMO_DE_SITIOS = 200;
const MS_POR_HORA = 60 * 60 * 1000;
const MS_QUE_CUENTAN = {
  varios_fallos: 24 * MS_POR_HORA,
  contrasena_conocida: MS_POR_HORA,
} as const;

type AvisoDeFallos = keyof typeof MS_QUE_CUENTAN;

interface FalloConSitio {
  usuariaId: string;
  aviso: AvisoDeFallos;
  sitio: string;
  en: Date;
}

@Injectable()
export class SitiosDeLosFallosService {
  readonly #fallos = new Map<string, FalloConSitio>();

  constructor(
    private readonly sitios: SitiosService,
    private readonly reloj: Reloj,
  ) {}

  apuntar(usuariaId: string, aviso: AvisoDeFallos, ip: string): void {
    const localizado = this.sitios.localizar(ip);
    if (!localizado) return;
    const sitio = describirSitio(localizado);
    const clave = JSON.stringify([usuariaId, aviso, sitio]);
    this.#fallos.delete(clave);
    this.#fallos.set(clave, { usuariaId, aviso, sitio, en: this.reloj.ahora() });
    this.#quitarElMasAntiguoSiNoCabe();
  }

  contar(usuariaId: string, aviso: AvisoDeFallos): number {
    this.olvidarLosAntiguos();
    return [...this.#fallos.values()].filter(
      (fallo) => fallo.usuariaId === usuariaId && fallo.aviso === aviso,
    ).length;
  }

  olvidar(usuariaId: string): void {
    this.#quitar((fallo) => fallo.usuariaId === usuariaId);
  }

  olvidarLosAntiguos(): void {
    const ahora = this.reloj.ahora().getTime();
    this.#quitar(({ aviso, en }) => ahora - en.getTime() >= MS_QUE_CUENTAN[aviso]);
  }

  #quitar(sobra: (fallo: FalloConSitio) => boolean): void {
    for (const [clave, fallo] of this.#fallos) if (sobra(fallo)) this.#fallos.delete(clave);
  }

  #quitarElMasAntiguoSiNoCabe(): void {
    if (this.#fallos.size <= MAXIMO_DE_SITIOS) return;
    const [masAntiguo = ''] = this.#fallos.keys();
    this.#fallos.delete(masAntiguo);
  }
}
