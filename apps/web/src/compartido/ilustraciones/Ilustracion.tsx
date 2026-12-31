import type { ComponentProps } from 'react';

import { buscarArchivo } from './archivos';

type Formato = 'avif' | 'webp';

interface PropiedadesIlustracion extends Omit<ComponentProps<'img'>, 'src' | 'srcSet'> {
  ruta: string;
  alt: string;
  versiones: Record<number, string>;
}

export function Ilustracion({
  ruta,
  alt,
  versiones,
  sizes,
  ...propiedades
}: PropiedadesIlustracion) {
  const [menor] = Object.keys(versiones);
  const enumerar = (formato: Formato) =>
    Object.entries(versiones)
      .map(([medida, cuando]) => `${buscarArchivo(`${ruta}-${medida}.${formato}`)} ${cuando}`)
      .join(', ');

  return (
    <picture className="contents">
      <source type="image/avif" srcSet={enumerar('avif')} sizes={sizes} />
      <img
        alt={alt}
        decoding="async"
        sizes={sizes}
        srcSet={enumerar('webp')}
        src={buscarArchivo(`${ruta}-${menor}.webp`)}
        {...propiedades}
      />
    </picture>
  );
}
