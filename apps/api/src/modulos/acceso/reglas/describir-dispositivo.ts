const NAVEGADORES: [RegExp, string][] = [
  [/Edg(e|A|iOS)?\//, 'Edge'],
  [/OPR\//, 'Opera'],
  [/(Firefox|FxiOS)\//, 'Firefox'],
  [/(Chrome|CriOS)\//, 'Chrome'],
  [/Safari\//, 'Safari'],
];

const SISTEMAS: [RegExp, string][] = [
  [/iPhone/, 'iPhone'],
  [/iPad/, 'iPad'],
  [/Android/, 'Android'],
  [/Windows/, 'Windows'],
  [/Macintosh/, 'Mac'],
  [/Linux/, 'Linux'],
];

export function describirDispositivo(navegador: string): string {
  const partes = [NAVEGADORES, SISTEMAS].flatMap(
    (conocidos) => conocidos.find(([patron]) => patron.test(navegador))?.[1] ?? [],
  );
  return partes.length > 0 ? partes.join(' en ') : 'Dispositivo desconocido';
}
