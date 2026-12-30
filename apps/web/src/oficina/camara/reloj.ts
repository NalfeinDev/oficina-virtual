export function crearReloj(): () => number {
  let anterior = 0;

  return () => {
    const ahora = Number(document.timeline.currentTime);
    const segundos = (ahora - anterior) / 1000;
    anterior = ahora;
    return segundos;
  };
}
