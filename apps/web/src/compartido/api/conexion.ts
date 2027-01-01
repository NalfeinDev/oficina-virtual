const oyentes = new Set<() => void>();
let hayConexion = true;

export function leerConexion(): boolean {
  return hayConexion;
}

export function apuntarConexion(hay: boolean): void {
  if (hay === hayConexion) return;
  hayConexion = hay;
  for (const avisar of oyentes) avisar();
}

export function escucharLaConexion(alCambiar: () => void): () => void {
  oyentes.add(alCambiar);
  return () => oyentes.delete(alCambiar);
}
