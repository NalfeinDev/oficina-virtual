const PIXELES_POR_PUNTO_EN_REPOSO = 2;
const MILISEGUNDOS_HASTA_AFINAR = 250;

interface Pintor {
  getPixelRatio: () => number;
  setPixelRatio: (pixelesPorPunto: number) => void;
}

export function crearNitidez(pintor: Pintor, pintarOtraVez: () => void) {
  let espera: ReturnType<typeof setTimeout> | undefined;

  function cambiarA(pixelesPorPunto: number) {
    if (pintor.getPixelRatio() !== pixelesPorPunto) pintor.setPixelRatio(pixelesPorPunto);
  }

  function cancelar() {
    clearTimeout(espera);
    espera = undefined;
  }

  return {
    alMoverse(pixelesPorPunto: number) {
      cancelar();
      cambiarA(pixelesPorPunto);
    },
    alPararse() {
      if (espera !== undefined || pintor.getPixelRatio() === PIXELES_POR_PUNTO_EN_REPOSO) return;
      espera = setTimeout(() => {
        cancelar();
        cambiarA(PIXELES_POR_PUNTO_EN_REPOSO);
        pintarOtraVez();
      }, MILISEGUNDOS_HASTA_AFINAR);
    },
    cancelar,
  };
}
