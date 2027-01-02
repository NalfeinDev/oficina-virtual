import type { DatoCifrado } from '../../src/infraestructura/cifrado/cifrar-campo.js';

interface Fila {
  id: string;
  usuariaId: string;
  [campo: string]: string | DatoCifrado;
}

interface Consulta {
  where?: { id?: { gt: string }; usuariaId?: { gt: string } };
}

interface Cambio {
  where: Record<string, string | DatoCifrado>;
  data: Record<string, DatoCifrado>;
}

class TablaFalsa {
  filas: Fila[] = [];

  async findMany({ where }: Consulta) {
    const despuesDe = where?.id?.gt ?? where?.usuariaId?.gt ?? '';
    return this.filas.filter(({ id }) => id > despuesDe).map((fila) => ({ ...fila }));
  }

  async updateMany({ where, data }: Cambio) {
    const fila = this.filas.find((una) =>
      Object.entries(where).every(([campo, valor]) => una[campo] === valor),
    );
    if (fila) Object.assign(fila, data);
    return { count: fila ? 1 : 0 };
  }
}

export const usuarias = new TablaFalsa();
export const accesosPendientes = new TablaFalsa();
export const tareas = new TablaFalsa();
export const palabrasAprendidas = new TablaFalsa();

export class BaseFalsa {
  readonly usuaria = usuarias;
  readonly accesoPendiente = accesosPendientes;
  readonly tarea = tareas;
  readonly palabrasAprendidas = palabrasAprendidas;

  async $disconnect(): Promise<void> {}
}
