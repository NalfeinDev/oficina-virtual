import { CameraControlsImpl } from '@react-three/drei';
import { type OrthographicCamera, Vector3 } from 'three';

import { CENTRO_DEL_SUELO, ELEVACION_DE_LA_CAMARA } from '../configuracion/medidas';
import {
  ALTURA_DE_LA_MIRADA,
  calcularZoomCompleto,
  calcularZoomMaximo,
  type Tamanio,
} from './encaje';
import { bajarAlSuelo, GIRO_DE_FRENTE, GIRO_MAXIMO, limitarALaOficina } from './limites';

const { ACTION } = CameraControlsImpl;

const DISTANCIA = 60;
const INCLINACION = Math.PI / 2 - ELEVACION_DE_LA_CAMARA;
const VELOCIDAD_DE_GIRO = 0.3;
const SEGUNDOS_DE_UNA_PAUSA = 0.2;
const SEGUNDOS_POR_FOTOGRAMA = 1 / 60;
const DESVIO_DESPRECIABLE = 1e-4;

const mirada = new Vector3();

export class ControlesDeLaOficina extends CameraControlsImpl {
  constructor(camara: OrthographicCamera, elemento?: HTMLElement) {
    super(camara, elemento);
    this.minZoom = camara.zoom;
    this.minDistance = DISTANCIA;
    this.maxDistance = DISTANCIA;
    this.minPolarAngle = INCLINACION;
    this.maxPolarAngle = INCLINACION;
    this.minAzimuthAngle = GIRO_DE_FRENTE - GIRO_MAXIMO;
    this.maxAzimuthAngle = GIRO_DE_FRENTE + GIRO_MAXIMO;
    this.dollyToCursor = true;
    this.truckSpeed = 1;
    this.azimuthRotateSpeed = VELOCIDAD_DE_GIRO;
    this.mouseButtons.left = ACTION.TRUCK;
    this.mouseButtons.middle = ACTION.NONE;
    this.mouseButtons.right = ACTION.ROTATE;
    this.touches.one = ACTION.TOUCH_TRUCK;
    void this.dollyTo(DISTANCIA, false);
    this.verTodo(false);
  }

  verTodo(conTransicion = true): void {
    const { x, z } = CENTRO_DEL_SUELO;
    void this.moveTo(x, ALTURA_DE_LA_MIRADA, z, conTransicion);
    void this.rotateTo(GIRO_DE_FRENTE, INCLINACION, conTransicion);
    void this.zoomTo(this.minZoom, conTransicion);
  }

  adaptarALaVentana(tamanio: Tamanio): void {
    const acercamiento = this.camera.zoom / this.minZoom;
    this.minZoom = calcularZoomCompleto(tamanio);
    this.maxZoom = calcularZoomMaximo(tamanio);
    void this.zoomTo(this.minZoom * acercamiento, false);
  }

  override truck(x: number, y: number, conTransicion = false): Promise<void> {
    void super.truck(x, 0, conTransicion);
    return this.forward(-y / Math.sin(ELEVACION_DE_LA_CAMARA), conTransicion);
  }

  override update(segundos: number): boolean {
    this.mantenerEnLaOficina();
    const vuelveDeUnaPausa = segundos > SEGUNDOS_DE_UNA_PAUSA;
    return super.update(vuelveDeUnaPausa ? SEGUNDOS_POR_FOTOGRAMA : segundos);
  }

  private mantenerEnLaOficina(): void {
    this.getTarget(mirada, true);
    const enElSuelo = bajarAlSuelo(mirada, this.azimuthAngle);
    const { x, y, z } = limitarALaOficina(enElSuelo, this.camera.zoom, this.minZoom);
    const desvio = Math.hypot(x - mirada.x, y - mirada.y, z - mirada.z);
    if (desvio > DESVIO_DESPRECIABLE) void this.moveTo(x, y, z, true);
  }
}
