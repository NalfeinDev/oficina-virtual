import { separarEnlaces } from './separar-enlaces';

export function TextoConEnlaces({ texto }: { texto: string }) {
  let desde = 0;
  const trozos = separarEnlaces(texto).map((trozo) => {
    const posicion = desde;
    desde += trozo.texto.length;
    return { ...trozo, posicion };
  });

  return trozos.map(({ texto: dicho, esEnlace, posicion }) =>
    esEnlace ? (
      <a
        key={posicion}
        href={dicho}
        target="_blank"
        rel="noopener noreferrer"
        className="relative z-10 rounded-minimo text-principal underline outline-principal wrap-anywhere focus-visible:outline-3"
      >
        {dicho}
      </a>
    ) : (
      dicho
    ),
  );
}
