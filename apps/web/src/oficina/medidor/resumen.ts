export interface Resumen {
  fps: number;
  entreFotogramas: number;
  peorEspera: number;
  trabajo: number;
}

export function resumirFotogramas(esperas: number[], trabajos: number[]): Resumen {
  const entreFotogramas = calcularMedia(esperas);
  return {
    fps: entreFotogramas > 0 ? 1000 / entreFotogramas : 0,
    entreFotogramas,
    peorEspera: Math.max(0, ...esperas),
    trabajo: calcularMedia(trabajos),
  };
}

export function escribirResumen(resumen: Resumen, estaQuieta: boolean): string {
  const { fps, entreFotogramas, peorEspera, trabajo } = resumen;
  return [
    `${Math.round(fps)} fps`,
    `${enMilisegundos(entreFotogramas)} por fotograma`,
    `peor ${enMilisegundos(peorEspera)}`,
    `código ${enMilisegundos(trabajo)}`,
    estaQuieta ? 'quieta' : 'en marcha',
  ].join(' · ');
}

function calcularMedia(valores: number[]): number {
  if (valores.length === 0) return 0;
  return valores.reduce((suma, valor) => suma + valor, 0) / valores.length;
}

function enMilisegundos(valor: number): string {
  return `${valor.toFixed(1).replace('.', ',')} ms`;
}
