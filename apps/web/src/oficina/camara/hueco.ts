import {
  calcularHuecoDelPanel,
  type HuecoDelPanel,
} from '../../compartido/panel/medidas-del-panel';
import type { Ejes } from './ejes';
import type { Tamanio } from './encaje';

export class HuecoLibre {
  private ventana: Tamanio = { width: 1, height: 1 };

  constructor(private readonly parteTapada: Ejes['parteTapada']) {}

  adaptar(ventana: Tamanio, tapadoALaIzquierda: number): void {
    this.ventana = ventana;
    this.parteTapada.destino = tapadoALaIzquierda / ventana.width;
  }

  get ahora(): Tamanio {
    return this.quitar(this.parteTapada.valor);
  }

  get alFinal(): Tamanio {
    return this.quitar(this.parteTapada.destino);
  }

  get delPanel(): HuecoDelPanel {
    return calcularHuecoDelPanel(this.ventana);
  }

  get desvioDelCentro(): number {
    return (this.ventana.width * this.parteTapada.valor) / 2;
  }

  private quitar(parte: number): Tamanio {
    const { width, height } = this.ventana;
    return { width: width * (1 - parte), height };
  }
}
