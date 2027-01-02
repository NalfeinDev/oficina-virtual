import { randomUUID } from 'node:crypto';

type Fila = Record<string, unknown>;
type Condicion = Record<string, unknown>;

interface Consulta {
  where: Condicion;
}

const CLAVES_COMPUESTAS = new Set(['tipo_claveHash', 'usuariaId_clave']);

const COMPARACIONES: Record<string, (valor: number, limite: number) => boolean> = {
  gt: (valor, limite) => valor > limite,
  gte: (valor, limite) => valor >= limite,
  lt: (valor, limite) => valor < limite,
  lte: (valor, limite) => valor <= limite,
};

const CAMBIOS: Record<string, (valor: number, cantidad: number) => number> = {
  increment: (valor, cantidad) => valor + cantidad,
  decrement: (valor, cantidad) => valor - cantidad,
};

export class TablaEnMemoria {
  filas: Fila[] = [];
  readonly #porDefecto: Fila;

  constructor(porDefecto: Fila = {}) {
    this.#porDefecto = porDefecto;
  }

  async findUnique({ where }: Consulta) {
    const [fila] = this.#buscar(where);
    return fila ? { ...fila } : null;
  }

  async findFirst() {
    const [fila] = this.filas;
    return fila ? { ...fila } : null;
  }

  async findUniqueOrThrow(consulta: Consulta) {
    const fila = await this.findUnique(consulta);
    if (!fila) throw new Error('No existe');
    return fila;
  }

  async findMany({
    where,
    skip = 0,
    take = Infinity,
  }: Consulta & { skip?: number; take?: number }) {
    return this.#buscar(where).slice(skip, skip + take);
  }

  async count({ where }: Consulta) {
    return this.#buscar(where).length;
  }

  async create({ data }: { data: Fila }) {
    const fila = { id: randomUUID(), ...this.#porDefecto, ...data };
    this.filas.push(fila);
    return { ...fila };
  }

  async createMany({ data }: { data: Fila[] }) {
    for (const fila of data) await this.create({ data: fila });
    return { count: data.length };
  }

  async updateMany({ where, data }: Consulta & { data: Fila }) {
    const encontradas = this.#buscar(where);
    for (const fila of encontradas) cambiar(fila, data);
    return { count: encontradas.length };
  }

  async update(consulta: Consulta & { data: Fila }) {
    await this.updateMany(consulta);
    return this.findUniqueOrThrow(consulta);
  }

  async updateManyAndReturn(consulta: Consulta & { data: Fila }) {
    const encontradas = this.#buscar(consulta.where);
    await this.updateMany(consulta);
    return encontradas.map((fila) => ({ ...fila }));
  }

  async groupBy({ by: [campo], where }: Consulta & { by: [string] }) {
    return [...Map.groupBy(this.#buscar(where), (fila) => fila[campo])].map(([valor, filas]) => ({
      [campo]: valor,
      _count: filas.length,
      _max: {
        diaDeLaSerie: filas
          .map(({ diaDeLaSerie }) => diaDeLaSerie)
          .toSorted(compararFechas)
          .at(-1),
      },
    }));
  }

  async deleteMany({ where }: Consulta) {
    const encontradas = this.#buscar(where);
    this.filas = this.filas.filter((fila) => !encontradas.includes(fila));
    return { count: encontradas.length };
  }

  async upsert({ where, create, update }: Consulta & { create: Fila; update: Fila }) {
    const { count } = await this.updateMany({ where, data: update });
    return count > 0 ? this.findUnique({ where }) : this.create({ data: create });
  }

  #buscar(where: Condicion): Fila[] {
    return this.filas.filter((fila) => cumple(fila, where));
  }
}

export class BaseEnMemoria {
  readonly usuaria = new TablaEnMemoria({
    contrasenaHash: null,
    pimientaVersion: null,
    totpCifrado: null,
    totpActivadoEn: null,
    totpUltimoIntervalo: null,
    codigoCerradoEn: null,
  });
  readonly sesion = new TablaEnMemoria({
    ciudad: null,
    region: null,
    pais: null,
    dispositivoId: null,
  });
  readonly dispositivoConfianza = new TablaEnMemoria({ conocidoId: null });
  readonly dispositivoConocido = new TablaEnMemoria();
  readonly accesoPendiente = new TablaEnMemoria({
    contrasenaHash: null,
    pimientaVersion: null,
    totpCifrado: null,
    fallos: 0,
  });
  readonly enlaceUnUso = new TablaEnMemoria({ usadoEn: null });
  readonly codigoRecuperacion = new TablaEnMemoria({ usadoEn: null });
  readonly intentoDeAcceso = new TablaEnMemoria({ fallos: 0, siguienteIntentoEn: null });
  readonly auditoria = new TablaEnMemoria();
  readonly tarea = new TablaEnMemoria({ version: 1 });
  readonly palabrasAprendidas = new TablaEnMemoria();

  async $transaction<T>(tarea: (transaccion: BaseEnMemoria) => Promise<T>): Promise<T> {
    const tablas = Object.values(this).filter((valor) => valor instanceof TablaEnMemoria);
    const copias = tablas.map(({ filas }) => structuredClone(filas));
    try {
      return await tarea(this);
    } catch (error) {
      for (const [posicion, tabla] of tablas.entries()) tabla.filas = copias[posicion] ?? [];
      throw error;
    }
  }

  async $queryRaw(): Promise<unknown[]> {
    return [];
  }

  async $disconnect(): Promise<void> {}

  onModuleDestroy(): void {}
}

function compararFechas(una: unknown, otra: unknown): number {
  return Number(una) - Number(otra);
}

function cumple(fila: Fila, where: Condicion): boolean {
  return Object.entries(where).every(([campo, esperado]) => {
    if (campo === 'OR' && Array.isArray(esperado)) {
      return esperado.some((opcion) => cumple(fila, opcion));
    }
    if (CLAVES_COMPUESTAS.has(campo) && esObjeto(esperado)) return cumple(fila, esperado);
    if (!esObjeto(esperado)) return Object.is(fila[campo], esperado);
    if (Array.isArray(esperado['in'])) return esperado['in'].includes(fila[campo]);
    if (Array.isArray(esperado['notIn'])) return !esperado['notIn'].includes(fila[campo]);
    if ('not' in esperado) return !Object.is(fila[campo], esperado['not']);
    return Object.entries(esperado).every(
      ([comparacion, limite]) =>
        fila[campo] !== null &&
        COMPARACIONES[comparacion]?.(Number(fila[campo]), Number(limite)) === true,
    );
  });
}

function cambiar(fila: Fila, data: Fila): void {
  for (const [campo, valor] of Object.entries(data)) {
    const [orden, cantidad] = esObjeto(valor) ? (Object.entries(valor)[0] ?? []) : [];
    const calcular = orden === undefined ? undefined : CAMBIOS[orden];
    fila[campo] = calcular ? calcular(Number(fila[campo]), Number(cantidad)) : valor;
  }
}

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return (
    typeof valor === 'object' && valor !== null && Object.getPrototypeOf(valor) === Object.prototype
  );
}
