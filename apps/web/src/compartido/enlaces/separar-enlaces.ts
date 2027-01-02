export interface Trozo {
  texto: string;
  esEnlace: boolean;
}

const ENLACE = /(https?:\/\/[^\s<>"]+)/i;
const PUNTUACION_FINAL = /[.,;:!?)»]+$/;

export function separarEnlaces(texto: string): Trozo[] {
  return texto
    .split(ENLACE)
    .flatMap((trozo): Trozo[] => {
      if (!ENLACE.test(trozo)) return [{ texto: trozo, esEnlace: false }];
      const enlace = trozo.replace(PUNTUACION_FINAL, '');
      return [
        { texto: enlace, esEnlace: URL.canParse(enlace) },
        { texto: trozo.slice(enlace.length), esEnlace: false },
      ];
    })
    .filter((trozo) => trozo.texto);
}
