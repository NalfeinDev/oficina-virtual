import type { DatoCifrado } from '../../src/infraestructura/cifrado/cifrar-campo.js';

interface Fila {
  id: string;
  usuariaId: string;
  totpCifrado: DatoCifrado;
}

interface Consulta {
  where: { id?: { gt: string } };
}

interface Cambio {
  where: { id: string; totpCifrado: DatoCifrado };
  data: { totpCifrado: DatoCifrado };
}

class TablaFalsa {
  filas: Fila[] = [];

  async findMany({ where }: Consulta) {
    return this.filas.filter(({ id }) => id > (where.id?.gt ?? '')).map((fila) => ({ ...fila }));
  }

  async updateMany({ where, data }: Cambio) {
    const fila = this.filas.find(
      ({ id, totpCifrado }) => id === where.id && totpCifrado === where.totpCifrado,
    );
    if (fila) fila.totpCifrado = data.totpCifrado;
    return { count: fila ? 1 : 0 };
  }
}

export const usuarias = new TablaFalsa();
export const accesosPendientes = new TablaFalsa();

export class BaseFalsa {
  readonly usuaria = usuarias;
  readonly accesoPendiente = accesosPendientes;

  async $disconnect(): Promise<void> {}
}
