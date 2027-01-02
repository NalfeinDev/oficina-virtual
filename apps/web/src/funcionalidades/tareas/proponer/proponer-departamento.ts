import {
  type Departamento,
  esquemaDepartamento,
} from '@oficina/contratos/departamentos/departamento';

import { NO_SON_ERRATAS, PALABRAS_DE_CADA_DEPARTAMENTO, VERBOS_DE_CUALQUIERA } from './palabras';
import { sacarRaices, sacarRaiz, seParecen } from './raices';

const SEPARADOR = ' ';
const SI_NO_ESTA_CLARO: Departamento = 'coordinacion';
const GANAN_EN_LA_DUDA: Departamento[] = ['salud', 'gastos'];

export type Aprendido = Readonly<Record<string, Departamento>>;

interface Pista {
  clave: string;
  departamento: Departamento;
}

const PISTAS = new Map(
  Object.entries(PALABRAS_DE_CADA_DEPARTAMENTO).flatMap(([id, grupos]) =>
    grupos
      .flat()
      .map((expresion): [string, Departamento] => [
        sacarRaices(expresion).join(SEPARADOR),
        esquemaDepartamento.parse(id),
      ]),
  ),
);
const VERBOS = new Set(VERBOS_DE_CUALQUIERA.map(sacarRaiz));
const BIEN_ESCRITAS = new Set([
  ...NO_SON_ERRATAS.map(sacarRaiz),
  ...VERBOS,
  ...[...PISTAS.keys()].flatMap((clave) => clave.split(SEPARADOR)),
]);

export function proponerDepartamento(texto: string, aprendido: Aprendido): Departamento {
  const pistas = buscarPistas(sacarRaices(texto), aprendido);
  const quienes = pistas.map(({ departamento }) => departamento);
  return (
    GANAN_EN_LA_DUDA.find((id) => quienes.includes(id)) ??
    pistas.find(({ clave }) => clave in aprendido)?.departamento ??
    elegirElMasNombrado(pistas)
  );
}

export function aprender(
  texto: string,
  departamento: Departamento,
  aprendido: Aprendido,
): Aprendido {
  const raices = sacarRaices(texto);
  const pistas = buscarPistas(raices, aprendido).map(({ clave }) => clave);
  const conSentido = raices.filter((raiz) => !VERBOS.has(raiz));
  const claves = [pistas, conSentido, raices].find((lista) => lista.length > 0) ?? [];
  return { ...aprendido, ...Object.fromEntries(claves.map((clave) => [clave, departamento])) };
}

function buscarPistas(raices: string[], aprendido: Aprendido): Pista[] {
  const conocidas = new Map([...PISTAS, ...Object.entries(aprendido)]);
  const deMasLargaAMasCorta = [...conocidas]
    .map(([clave, departamento]) => ({ clave, departamento, partes: clave.split(SEPARADOR) }))
    .toSorted((una, otra) => otra.partes.length - una.partes.length);
  const libres: (string | undefined)[] = [...raices];

  return deMasLargaAMasCorta.filter(({ partes }) => {
    const desde = libres.findIndex((_, inicio) =>
      partes.every((parte, posicion) => esLaMisma(libres[inicio + posicion], parte)),
    );
    if (desde === -1) return false;
    libres.fill(undefined, desde, desde + partes.length);
    return true;
  });
}

function esLaMisma(escrita: string | undefined, buena: string): boolean {
  if (escrita === undefined) return false;
  return BIEN_ESCRITAS.has(escrita) ? escrita === buena : seParecen(escrita, buena);
}

function elegirElMasNombrado(pistas: Pista[]): Departamento {
  const puntos = new Map<Departamento, number>();
  for (const { clave, departamento } of pistas) {
    const valor = clave.split(SEPARADOR).length;
    puntos.set(departamento, (puntos.get(departamento) ?? 0) + valor);
  }
  const [primero, segundo] = [...puntos].toSorted(([, unos], [, otros]) => otros - unos);
  return primero && primero[1] !== segundo?.[1] ? primero[0] : SI_NO_ESTA_CLARO;
}
