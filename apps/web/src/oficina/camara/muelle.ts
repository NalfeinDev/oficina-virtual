export interface Muelle {
  valor: number;
  velocidad: number;
  destino: number;
}

export function crearMuelle(valor: number): Muelle {
  return { valor, velocidad: 0, destino: valor };
}

export function avanzarMuelle(muelle: Muelle, segundos: number, suavidad: number): void {
  const frecuencia = 2 / suavidad;
  const distancia = muelle.valor - muelle.destino;
  const impulso = muelle.velocidad + frecuencia * distancia;
  const freno = Math.exp(-frecuencia * segundos);

  muelle.valor = muelle.destino + (distancia + impulso * segundos) * freno;
  muelle.velocidad = (muelle.velocidad - frecuencia * impulso * segundos) * freno;
}

export function frenarMuelle(muelle: Muelle, suavidad: number): void {
  muelle.destino = muelle.valor + (muelle.velocidad * suavidad) / 2;
}

export function llegarDeGolpe(muelle: Muelle): void {
  muelle.valor = muelle.destino;
  muelle.velocidad = 0;
}

export function estaParado({ valor, velocidad, destino }: Muelle, minimo: number): boolean {
  return Math.abs(valor - destino) < minimo && Math.abs(velocidad) < minimo;
}
