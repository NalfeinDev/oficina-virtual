import type { RefObject } from 'react';

import { type LugarConRotulo, LUGARES_CON_ROTULO } from './lugares-con-rotulo';

export function Rotulos({ contenedor }: { contenedor: RefObject<HTMLDivElement | null> }) {
  return (
    <div
      ref={contenedor}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {LUGARES_CON_ROTULO.map((lugar) => (
        <div
          key={lugar.id}
          className="group invisible absolute top-0 left-0 text-center whitespace-nowrap text-tinta will-change-transform data-formato:visible"
        >
          {lugar.avatar ? <RotuloDeDepartamento {...lugar} /> : <RotuloDiscreto {...lugar} />}
        </div>
      ))}
    </div>
  );
}

function RotuloDeDepartamento({ avatar, nombre }: LugarConRotulo) {
  return (
    <div className="rounded-xl bg-white/90 px-2 py-0.5 shadow-sm">
      <p className="text-sm leading-5 font-bold">{avatar}</p>
      <p className="text-xs leading-4 group-data-[formato=corto]:hidden">{nombre}</p>
    </div>
  );
}

function RotuloDiscreto({ nombre }: LugarConRotulo) {
  return <p className="rounded-lg bg-white/50 px-1.5 text-xs leading-5">{nombre}</p>;
}
