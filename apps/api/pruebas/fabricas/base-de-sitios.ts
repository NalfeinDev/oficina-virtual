type Valor = string | number | Valor[] | { [clave: string]: Valor };

const BITS_DE_UNA_IP = 128;
const BYTES_POR_NODO = 8;
const SEPARACION = Buffer.alloc(16);
const MARCA = Buffer.from('\u{ab}\u{cd}\u{ef}MaxMind.com', 'latin1');

interface Nodo {
  hijos: [number | undefined, number | undefined];
}

export function ficharSitio(pais: string, region?: string, ciudad?: string): Valor {
  return {
    country: { iso_code: pais },
    ...(region && { subdivisions: [{ names: { en: region } }] }),
    ...(ciudad && { city: { names: { en: ciudad } } }),
  };
}

export function crearBaseDeSitios(sitios: Record<string, Valor>, tipo = 'DBIP-City-Lite'): Buffer {
  const nodos: Nodo[] = [{ hijos: [undefined, undefined] }];
  const datos: Buffer[] = [];
  const hojas: { nodo: Nodo; lado: 0 | 1; desde: number }[] = [];
  let desde = 0;
  for (const [ip, ficha] of Object.entries(sitios)) {
    const bits = escribirBits(ip);
    const { nodo, lado } = abrirCamino(nodos, bits);
    hojas.push({ nodo, lado, desde });
    const dato = codificar(ficha);
    datos.push(dato);
    desde += dato.length;
  }
  for (const { nodo, lado, desde: sitio } of hojas) {
    nodo.hijos[lado] = nodos.length + SEPARACION.length + sitio;
  }
  const arbol = Buffer.alloc(nodos.length * BYTES_POR_NODO);
  for (const [posicion, { hijos }] of nodos.entries()) {
    arbol.writeUInt32BE(hijos[0] ?? nodos.length, posicion * BYTES_POR_NODO);
    arbol.writeUInt32BE(hijos[1] ?? nodos.length, posicion * BYTES_POR_NODO + 4);
  }
  const metadatos = codificar({
    binary_format_major_version: 2,
    binary_format_minor_version: 0,
    build_epoch: 1,
    database_type: tipo,
    description: { en: 'Inventada' },
    ip_version: 6,
    languages: ['en'],
    node_count: nodos.length,
    record_size: 32,
  });
  return Buffer.concat([arbol, SEPARACION, ...datos, MARCA, metadatos]);
}

function abrirCamino(nodos: Nodo[], bits: string): { nodo: Nodo; lado: 0 | 1 } {
  let actual = nodos[0];
  for (const bit of bits.slice(0, -1)) {
    const lado = bit === '1' ? 1 : 0;
    let siguiente = actual?.hijos[lado];
    if (siguiente === undefined) {
      siguiente = nodos.push({ hijos: [undefined, undefined] }) - 1;
      if (actual) actual.hijos[lado] = siguiente;
    }
    actual = nodos[siguiente];
  }
  if (!actual) throw new Error('Camino sin nodo');
  return { nodo: actual, lado: bits.endsWith('1') ? 1 : 0 };
}

function escribirBits(ip: string): string {
  if (!ip.includes(':')) {
    const bits = ip.split('.').map((parte) => Number(parte).toString(2).padStart(8, '0'));
    return bits.join('').padStart(BITS_DE_UNA_IP, '0');
  }
  const grupos = ip.replace('::', '').split(':');
  const bits = grupos.map((grupo) => Number.parseInt(grupo, 16).toString(2).padStart(16, '0'));
  return bits.join('').padEnd(BITS_DE_UNA_IP, '0');
}

function codificar(valor: Valor): Buffer {
  if (typeof valor === 'string') {
    const texto = Buffer.from(valor);
    return Buffer.concat([escribirCabecera(2, texto.length), texto]);
  }
  if (typeof valor === 'number') {
    const numero = Buffer.alloc(4);
    numero.writeUInt32BE(valor);
    return Buffer.concat([escribirCabecera(6, numero.length), numero]);
  }
  if (Array.isArray(valor)) {
    return Buffer.concat([Buffer.from([valor.length, 11 - 7]), ...valor.map(codificar)]);
  }
  const pares = Object.entries(valor);
  return Buffer.concat([
    escribirCabecera(7, pares.length),
    ...pares.flatMap(([clave, dato]) => [codificar(clave), codificar(dato)]),
  ]);
}

function escribirCabecera(tipo: number, largo: number): Buffer {
  return Buffer.from([(tipo << 5) | largo]);
}
