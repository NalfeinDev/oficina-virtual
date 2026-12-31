import { cn } from 'cn';

import { VELO } from './cristal';
import movilAvif from './fondo/oficina-movil.avif';
import movilWebp from './fondo/oficina-movil.webp';
import ordenadorAvif from './fondo/oficina-ordenador.avif';
import ordenadorWebp from './fondo/oficina-ordenador.webp';

const EN_ORDENADOR = '(min-width: 900px)';

export function FondoDeLaOficina() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden">
      <picture>
        <source media={EN_ORDENADOR} type="image/avif" srcSet={ordenadorAvif} />
        <source media={EN_ORDENADOR} type="image/webp" srcSet={ordenadorWebp} />
        <source type="image/avif" srcSet={movilAvif} />
        <img
          src={movilWebp}
          alt=""
          decoding="sync"
          fetchPriority="high"
          className="size-full scale-115 object-cover blur-sm dark:brightness-140"
        />
      </picture>
      <div className={cn('absolute inset-0', VELO)} />
    </div>
  );
}
