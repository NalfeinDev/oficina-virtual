const MS_DE_RESPIRO = 1_000;

export function esperarAQueAcabeLaCarga(alAcabar: () => void): () => void {
  let espera: ReturnType<typeof setTimeout> | undefined;
  const respirar = () => {
    espera = setTimeout(alAcabar, MS_DE_RESPIRO);
  };

  if (document.readyState === 'complete') respirar();
  else window.addEventListener('load', respirar, { once: true });

  return () => {
    clearTimeout(espera);
    window.removeEventListener('load', respirar);
  };
}
