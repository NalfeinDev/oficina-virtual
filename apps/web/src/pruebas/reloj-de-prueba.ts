const MILISEGUNDOS_POR_FOTOGRAMA = 1000 / 60;

export function simularRelojDeFotogramas(): void {
  let instante = 0;
  Object.defineProperty(document, 'timeline', {
    configurable: true,
    value: {
      get currentTime() {
        instante += MILISEGUNDOS_POR_FOTOGRAMA;
        return instante;
      },
    },
  });
}
