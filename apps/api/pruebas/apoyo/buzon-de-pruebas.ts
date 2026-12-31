import {
  type Carta,
  CorreoSaliente,
} from '../../src/infraestructura/correo-saliente/correo-saliente.js';

export class BuzonDePruebas extends CorreoSaliente {
  readonly cartas: Carta[] = [];

  async enviar(carta: Carta): Promise<void> {
    this.cartas.push(carta);
  }
}
