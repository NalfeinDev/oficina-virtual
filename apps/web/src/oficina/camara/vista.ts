import type { OrthographicCamera } from 'three';

import { CENTRO_DEL_SUELO } from '../configuracion/medidas';
import {
  crearEjes,
  dejarQuietosSiHanLlegado,
  interrumpirViaje,
  moverEje,
  prepararViaje,
  SUAVIDAD,
} from './ejes';
import {
  ALTURA_DE_LA_MIRADA,
  calcularAcercamientoMaximo,
  calcularZoomCompleto,
  type Tamanio,
} from './encaje';
import { calcularAlcanceHasta, calcularEnfoque } from './enfoque';
import { HuecoLibre } from './hueco';
import {
  GIRO_DE_FRENTE,
  GIRO_MAXIMO,
  limitar,
  limitarALaOficina,
  MITAD_DEL_SUELO,
} from './limites';
import { llegarDeGolpe } from './muelle';
import {
  calcularPosicionDeLaCamara,
  llevarAlSuelo,
  type PuntoDelSuelo,
  type PuntoDePantalla,
} from './suelo';

export const SEGUNDOS_DEL_PRIMER_FOTOGRAMA = 1 / 60;
type CamaraConZoom = Pick<
  OrthographicCamera,
  'position' | 'lookAt' | 'zoom' | 'updateProjectionMatrix'
>;

const CENTRO_DEL_HUECO: PuntoDePantalla = { x: 0, y: 0 };

export class VistaDeLaOficina {
  private readonly ejes = crearEjes();
  private cursor: PuntoDePantalla = CENTRO_DEL_HUECO;
  private readonly hueco = new HuecoLibre(this.ejes.parteTapada);
  private alcance: PuntoDelSuelo = MITAD_DEL_SUELO;
  private zonaEnfocada: PuntoDelSuelo | undefined;
  private estaDeViaje = false;
  private enMarcha = false;
  private haEmpezado = false;

  adaptarALaVentana(tamanio: Tamanio, tapadoALaIzquierda = 0): void {
    this.hueco.adaptar(tamanio, tapadoALaIzquierda);
    this.cursor = CENTRO_DEL_HUECO;
    if (!this.haEmpezado) llegarDeGolpe(this.ejes.parteTapada);
    this.ejes.acercamiento.suavidad = SUAVIDAD.conRueda;
    this.cambiarAcercamiento(0);
    if (this.estaDeViaje && this.zonaEnfocada) this.enfocar(this.zonaEnfocada);
  }

  acercar(cuanto: number, cursor?: PuntoDePantalla): void {
    this.ejes.acercamiento.suavidad = SUAVIDAD.conRueda;
    this.tomarElMando();
    this.cursor = cursor
      ? { x: cursor.x - this.hueco.desvioDelCentro, y: cursor.y }
      : CENTRO_DEL_HUECO;
    this.cambiarAcercamiento(cuanto);
  }

  desplazar(x: number, y: number): void {
    this.ejes.x.suavidad = SUAVIDAD.alArrastrar;
    this.ejes.z.suavidad = SUAVIDAD.alArrastrar;
    this.tomarElMando();
    const enElSuelo = llevarAlSuelo({ x, y }, this.ejes.giro.valor);
    this.ejes.x.destino -= enElSuelo.x / this.zoom;
    this.ejes.z.destino -= enElSuelo.z / this.zoom;
    this.mantenerEnLaOficina();
  }

  girar(cuanto: number): void {
    const { giro } = this.ejes;
    giro.suavidad = SUAVIDAD.alArrastrar;
    this.tomarElMando();
    giro.destino = limitar(
      giro.destino + cuanto,
      GIRO_DE_FRENTE - GIRO_MAXIMO,
      GIRO_DE_FRENTE + GIRO_MAXIMO,
    );
  }

  verTodo(): void {
    this.zonaEnfocada = undefined;
    this.ejes.giro.destino = GIRO_DE_FRENTE;
    this.viajarA({ ...CENTRO_DEL_SUELO, zoom: calcularZoomCompleto(this.hueco.alFinal) });
  }

  enfocar(centroDeZona: PuntoDelSuelo): void {
    const { alFinal, delPanel } = this.hueco;
    const enfoque = calcularEnfoque(centroDeZona, alFinal, delPanel, this.ejes.giro.destino);
    this.zonaEnfocada = centroDeZona;
    this.alcance = calcularAlcanceHasta(enfoque, this.hueco.alFinal);
    this.viajarA(enfoque);
  }

  avanzar(segundos: number, conInercia = true): boolean {
    const transcurrido = this.enMarcha ? segundos : SEGUNDOS_DEL_PRIMER_FOTOGRAMA;
    const { x, z, giro, acercamiento, parteTapada } = this.ejes;
    this.haEmpezado = true;

    const zoomAnterior = this.zoom;
    moverEje(parteTapada, transcurrido, conInercia);
    moverEje(acercamiento, transcurrido, conInercia);
    this.sujetarLoQueHayBajoElCursor(zoomAnterior);
    if (!this.estaDeViaje) this.mantenerEnLaOficina();
    for (const eje of [x, z, giro]) moverEje(eje, transcurrido, conInercia);

    this.enMarcha = !dejarQuietosSiHanLlegado(this.ejes);
    return this.enMarcha;
  }

  colocar(camara: CamaraConZoom): void {
    const giro = this.ejes.giro.valor;
    const desvio = llevarAlSuelo({ x: this.hueco.desvioDelCentro / this.zoom, y: 0 }, giro);
    const mirada = { x: this.ejes.x.valor - desvio.x, z: this.ejes.z.valor - desvio.z };
    const { x, y, z } = calcularPosicionDeLaCamara(mirada, giro);
    camara.position.set(x, y, z);
    camara.lookAt(mirada.x, ALTURA_DE_LA_MIRADA, mirada.z);
    camara.zoom = this.zoom;
    camara.updateProjectionMatrix();
  }

  private get zoomCompleto(): number {
    return calcularZoomCompleto(this.hueco.ahora);
  }

  private get zoom(): number {
    return this.zoomCompleto * Math.exp(this.ejes.acercamiento.valor);
  }

  private viajarA({ x, z, zoom }: PuntoDelSuelo & { zoom: number }): void {
    prepararViaje(this.ejes);
    this.estaDeViaje = true;
    this.cursor = CENTRO_DEL_HUECO;
    this.ejes.x.destino = x;
    this.ejes.z.destino = z;
    this.ejes.acercamiento.destino = Math.log(zoom / calcularZoomCompleto(this.hueco.alFinal));
  }

  private tomarElMando(): void {
    if (this.estaDeViaje) interrumpirViaje(this.ejes);
    this.estaDeViaje = false;
  }

  private cambiarAcercamiento(cuanto: number): void {
    const { acercamiento } = this.ejes;
    const maximo = calcularAcercamientoMaximo(this.hueco.alFinal);
    acercamiento.destino = limitar(acercamiento.destino + cuanto, 0, maximo);
  }

  private sujetarLoQueHayBajoElCursor(zoomAnterior: number): void {
    const metrosPorPixel = 1 / zoomAnterior - 1 / this.zoom;
    const enElSuelo = llevarAlSuelo(this.cursor, this.ejes.giro.valor);
    for (const nombre of ['x', 'z'] as const) {
      this.ejes[nombre].valor += enElSuelo[nombre] * metrosPorPixel;
      this.ejes[nombre].destino += enElSuelo[nombre] * metrosPorPixel;
    }
  }

  private mantenerEnLaOficina(): void {
    for (const nombre of ['x', 'z'] as const) {
      const eje = this.ejes[nombre];
      const { zoom, zoomCompleto, alcance } = this;
      eje.destino = limitarALaOficina(nombre, eje.destino, zoom, zoomCompleto, alcance);
    }
  }
}
