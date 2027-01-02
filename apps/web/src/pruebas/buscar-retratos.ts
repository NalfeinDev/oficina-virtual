export function buscarRetratos(contenedor: Element): (string | undefined)[] {
  const imagenes = [...contenedor.querySelectorAll('img[alt=""][src*="/retratos/"]')];
  return imagenes.map((imagen) => /retratos\/(\w+)-/.exec(imagen.getAttribute('src') ?? '')?.[1]);
}
