export function mirarAKiro() {
  const posturas = [...document.querySelectorAll<HTMLImageElement>('img[src*="/entrada/"]')];
  const visibles = posturas.filter((postura) => !postura.classList.contains('opacity-0'));
  return visibles.map(({ src }) => /kiro-\w+/.exec(src)?.[0]);
}
