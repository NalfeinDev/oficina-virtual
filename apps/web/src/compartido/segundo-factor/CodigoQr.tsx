import { dibujarQr } from './dibujar-qr';

export function CodigoQr({ direccion }: { direccion: string }) {
  const { lado, trazo } = dibujarQr(direccion);

  return (
    <svg
      role="img"
      aria-label="Código QR para tu aplicación de códigos"
      viewBox={`0 0 ${lado} ${lado}`}
      shapeRendering="crispEdges"
      className="mx-auto w-55 max-w-full rounded-medio"
    >
      <rect width={lado} height={lado} className="fill-white" />
      <path d={trazo} className="fill-black" />
    </svg>
  );
}
