const DOCUMENTOS = [/\.md$/, /^imagenes\/[^/]+\.(png|jpe?g|webp|gif|svg)$/];

export function sonSoloDocumentos(archivos: string[]): boolean {
  return (
    archivos.length > 0 &&
    archivos.every((archivo) => DOCUMENTOS.some((patron) => patron.test(archivo)))
  );
}
