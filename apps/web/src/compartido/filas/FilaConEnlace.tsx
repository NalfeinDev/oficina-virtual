import type { ReactNode } from 'react';
import { Link, type To } from 'react-router';

import { type PropiedadesTextoDeFila, TextoDeFila } from './TextoDeFila';

interface PropiedadesFilaConEnlace extends PropiedadesTextoDeFila {
  a: To;
  children?: ReactNode;
}

export function FilaConEnlace({ a, children, ...texto }: PropiedadesFilaConEnlace) {
  return (
    <div className="flex items-stretch hover:bg-principal-suave">
      <Link
        to={a}
        className="flex min-h-control min-w-0 flex-1 items-center px-4 outline-principal focus-visible:outline-3 focus-visible:-outline-offset-3"
      >
        <TextoDeFila {...texto} />
      </Link>
      {children}
    </div>
  );
}
