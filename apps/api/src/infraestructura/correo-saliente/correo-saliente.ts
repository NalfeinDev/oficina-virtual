export interface Carta {
  para: string;
  asunto: string;
  texto: string;
}

export abstract class CorreoSaliente {
  abstract enviar(carta: Carta): Promise<void>;
}
