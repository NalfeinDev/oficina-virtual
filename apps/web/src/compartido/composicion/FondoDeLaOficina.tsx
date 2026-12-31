import movilAvif from './fondo/oficina-movil.avif';
import movilWebp from './fondo/oficina-movil.webp';
import ordenadorAvif from './fondo/oficina-ordenador.avif';
import ordenadorWebp from './fondo/oficina-ordenador.webp';

const EN_ORDENADOR = '(min-width: 900px)';

export function FondoDeLaOficina() {
  return (
    <div
      aria-hidden
      className="h-[30dvh] shrink-0 overflow-hidden lateral:fixed lateral:inset-0 lateral:-z-10 lateral:h-auto max-lateral:bajo:hidden"
    >
      <picture>
        <source media={EN_ORDENADOR} type="image/avif" srcSet={ordenadorAvif} />
        <source media={EN_ORDENADOR} type="image/webp" srcSet={ordenadorWebp} />
        <source type="image/avif" srcSet={movilAvif} />
        <img
          src={movilWebp}
          alt=""
          decoding="sync"
          fetchPriority="high"
          className="size-full object-cover lateral:scale-115"
        />
      </picture>
    </div>
  );
}
