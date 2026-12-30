const MS_POR_MINUTO = 60_000;
const MS_POR_DIA = 24 * 60 * MS_POR_MINUTO;
const MS_SIN_USO = 7 * MS_POR_DIA;
const MS_ENTRE_APUNTES_DE_USO = 5 * MS_POR_MINUTO;

interface Vigencia {
  ultimoUsoEn: Date;
  caducaEn: Date;
}

export function estaCaducada({ ultimoUsoEn, caducaEn }: Vigencia, ahora: Date): boolean {
  const limiteSinUso = ultimoUsoEn.getTime() + MS_SIN_USO;
  return ahora.getTime() >= Math.min(caducaEn.getTime(), limiteSinUso);
}

export function tocaApuntarElUso({ ultimoUsoEn }: Vigencia, ahora: Date): boolean {
  return ahora.getTime() - ultimoUsoEn.getTime() >= MS_ENTRE_APUNTES_DE_USO;
}
