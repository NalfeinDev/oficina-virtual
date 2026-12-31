const ARCHIVOS = import.meta.glob<string>('./{retratos,escenas,entrada}/*.{avif,webp}', {
  eager: true,
  query: '?no-inline',
  import: 'default',
});

export function buscarArchivo(ruta: string): string {
  const direccion = ARCHIVOS[`./${ruta}`];
  if (!direccion) throw new Error(`Falta la ilustración ${ruta}`);
  return direccion;
}
