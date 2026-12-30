import type { OrthographicCamera } from 'three';

import { CENTRO_DEL_SUELO, ELEVACION_DE_LA_CAMARA } from '../configuracion/medidas';
import {
  ALTURA_DE_LA_MIRADA,
  calcularZoomCompleto,
  calcularZoomMaximo,
  type Tamanio,
} from './encaje';
import { GIRO_DE_FRENTE, GIRO_MAXIMO, limitar, limitarALaOficina } from './limites';
import { avanzarMuelle, crearMuelle, estaParado, llegarDeGolpe, type Muelle } from './muelle';

const DISTANCIA = 60;
const DISTANCIA_EN_PLANTA = DISTANCIA * Math.cos(ELEVACION_DE_LA_CAMARA);
const ALTURA = ALTURA_DE_LA_MIRADA + DISTANCIA * Math.sin(ELEVACION_DE_LA_CAMARA);

const SUAVIDAD = { alVolar: 0.3, conRueda: 0.18, alArrastrar: 0.08 };
const SEGUNDOS_DEL_PRIMER_FOTOGRAMA = 1 / 60;
const MOVIMIENTO_INVISIBLE = 1e-4;

export interface PuntoDePantalla {
  x: number;
  y: number;
}

export class VistaDeLaOficina {
  private readonly x = crearMuelle(CENTRO_DEL_SUELO.x);
  private readonly z = crearMuelle(CENTRO_DEL_SUELO.z);
  private readonly giro = crearMuelle(GIRO_DE_FRENTE);
  private readonly acercamiento = crearMuelle(0);
  private readonly suavidad = {
    suelo: SUAVIDAD.alVolar,
    giro: SUAVIDAD.alVolar,
    acercamiento: SUAVIDAD.alVolar,
  };
  private cursor: PuntoDePantalla = { x: 0, y: 0 };
  private zoomCompleto = 1;
  private acercamientoMaximo = 0;
  private enMarcha = false;

  adaptarALaVentana(tamanio: Tamanio): void {
    this.zoomCompleto = calcularZoomCompleto(tamanio);
    this.acercamientoMaximo = Math.log(calcularZoomMaximo(tamanio) / this.zoomCompleto);
    this.acercar(0, this.cursor);
  }

  acercar(cuanto: number, cursor: PuntoDePantalla): void {
    this.cursor = cursor;
    this.suavidad.acercamiento = SUAVIDAD.conRueda;
    const destino = this.acercamiento.destino + cuanto;
    this.acercamiento.destino = limitar(destino, 0, this.acercamientoMaximo);
  }

  desplazar(x: number, y: number): void {
    this.suavidad.suelo = SUAVIDAD.alArrastrar;
    const enElSuelo = this.medirEnElSuelo({ x, y });
    this.x.destino -= enElSuelo.x / this.zoom;
    this.z.destino -= enElSuelo.z / this.zoom;
    this.mantenerEnLaOficina();
  }

  girar(cuanto: number): void {
    this.suavidad.giro = SUAVIDAD.alArrastrar;
    this.giro.destino = limitar(
      this.giro.destino + cuanto,
      GIRO_DE_FRENTE - GIRO_MAXIMO,
      GIRO_DE_FRENTE + GIRO_MAXIMO,
    );
  }

  verTodo(): void {
    this.suavidad.suelo = SUAVIDAD.alVolar;
    this.suavidad.giro = SUAVIDAD.alVolar;
    this.suavidad.acercamiento = SUAVIDAD.alVolar;
    this.cursor = { x: 0, y: 0 };
    this.x.destino = CENTRO_DEL_SUELO.x;
    this.z.destino = CENTRO_DEL_SUELO.z;
    this.giro.destino = GIRO_DE_FRENTE;
    this.acercamiento.destino = 0;
  }

  avanzar(segundos: number, conInercia = true): boolean {
    const transcurrido = this.enMarcha ? segundos : SEGUNDOS_DEL_PRIMER_FOTOGRAMA;
    const mover = (muelle: Muelle, suavidad: number) =>
      conInercia ? avanzarMuelle(muelle, transcurrido, suavidad) : llegarDeGolpe(muelle);

    const zoomAnterior = this.zoom;
    mover(this.acercamiento, this.suavidad.acercamiento);
    this.sujetarLoQueHayBajoElCursor(zoomAnterior);
    this.mantenerEnLaOficina();
    mover(this.x, this.suavidad.suelo);
    mover(this.z, this.suavidad.suelo);
    mover(this.giro, this.suavidad.giro);

    const muelles = [this.x, this.z, this.giro, this.acercamiento];
    this.enMarcha = !muelles.every((muelle) => estaParado(muelle, MOVIMIENTO_INVISIBLE));
    if (!this.enMarcha) muelles.forEach(llegarDeGolpe);
    return this.enMarcha;
  }

  colocar(camara: OrthographicCamera): void {
    const [x, z, giro] = [this.x.valor, this.z.valor, this.giro.valor];
    camara.position.set(
      x + Math.sin(giro) * DISTANCIA_EN_PLANTA,
      ALTURA,
      z + Math.cos(giro) * DISTANCIA_EN_PLANTA,
    );
    camara.lookAt(x, ALTURA_DE_LA_MIRADA, z);
    camara.zoom = this.zoom;
    camara.updateProjectionMatrix();
  }

  private get zoom(): number {
    return this.zoomCompleto * Math.exp(this.acercamiento.valor);
  }

  private sujetarLoQueHayBajoElCursor(zoomAnterior: number): void {
    const metrosPorPixel = 1 / zoomAnterior - 1 / this.zoom;
    const { x, z } = this.medirEnElSuelo(this.cursor);
    this.x.valor += x * metrosPorPixel;
    this.x.destino += x * metrosPorPixel;
    this.z.valor += z * metrosPorPixel;
    this.z.destino += z * metrosPorPixel;
  }

  private mantenerEnLaOficina(): void {
    this.x.destino = limitarALaOficina('x', this.x.destino, this.zoom, this.zoomCompleto);
    this.z.destino = limitarALaOficina('z', this.z.destino, this.zoom, this.zoomCompleto);
  }

  private medirEnElSuelo({ x, y }: PuntoDePantalla): { x: number; z: number } {
    const haciaLaCamara = y / Math.sin(ELEVACION_DE_LA_CAMARA);
    const [seno, coseno] = [Math.sin(this.giro.valor), Math.cos(this.giro.valor)];
    return { x: x * coseno + haciaLaCamara * seno, z: haciaLaCamara * coseno - x * seno };
  }
}
