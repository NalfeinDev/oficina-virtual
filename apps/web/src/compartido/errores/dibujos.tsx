import type { ComponentType } from 'react';

import { Cafetera, Candado, Puerta, RelojDeArena, Valla } from './dibujos-de-acceso';
import type { Dibujo } from './fallos';

const PAPEL = 'fill-superficie stroke-tinta-suave stroke-2';
const TRAZO = 'fill-none stroke-tinta-suave stroke-2';

function Papeles() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <g transform="rotate(-14 130 90)">
        <rect x="114" y="74" width="30" height="36" rx="3" className={PAPEL} />
        <path d="M120 84h18M120 91h18M120 98h10" className={TRAZO} />
      </g>
      <g transform="rotate(18 168 92)">
        <rect x="152" y="70" width="30" height="36" rx="3" className={PAPEL} />
        <path d="M158 80h18M158 87h18M158 94h10" className={TRAZO} />
      </g>
      <g transform="rotate(32 142 40)">
        <rect x="128" y="24" width="26" height="32" rx="3" className={PAPEL} />
        <path d="M134 33h14M134 40h14" className={TRAZO} />
      </g>
    </g>
  );
}

function Cartel() {
  return (
    <g>
      <rect x="145" y="50" width="8" height="60" rx="3" className="fill-mueble-madera" />
      <path
        d="M118 24h48l14 15-14 15h-48a4 4 0 0 1-4-4V28a4 4 0 0 1 4-4z"
        className="fill-madera stroke-mueble-madera stroke-2"
        strokeLinejoin="round"
      />
      <g className="fill-tinta-suave">
        <ellipse cx="143" cy="44" rx="7" ry="5.5" />
        <circle cx="133" cy="38" r="2.6" />
        <circle cx="139" cy="33" r="2.6" />
        <circle cx="147" cy="33" r="2.6" />
        <circle cx="153" cy="38" r="2.6" />
      </g>
    </g>
  );
}

function Enchufe() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M108 100c14 6 20-4 16-16s2-22 12-22" className={TRAZO} />
      <rect x="136" y="53" width="14" height="18" rx="4" className={PAPEL} />
      <path d="M150 58h6M150 66h6" className={TRAZO} />
      <rect x="168" y="51" width="14" height="22" rx="4" className={PAPEL} />
      <path d="M182 62c12 0 6 22 0 28s-4 14 8 14" className={TRAZO} />
      <path d="M160 40v-8M151 43l-5-6M169 43l5-6" className={TRAZO} />
    </g>
  );
}

function Lienzo() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M130 84l-10 26M170 84l10 26M150 84v24M150 24v-8"
        className="fill-none stroke-mueble-madera stroke-4"
      />
      <rect x="116" y="24" width="68" height="60" rx="4" className={PAPEL} />
      <path d="M128 60l20-12 24 14-20 12z" className="fill-madera" />
      <path d="M128 60v-14l20-12v14" className={TRAZO} />
      <path d="M148 34l24 14v14" className={TRAZO} strokeDasharray="3 5" />
    </g>
  );
}

export const DIBUJOS = {
  papeles: Papeles,
  cartel: Cartel,
  enchufe: Enchufe,
  lienzo: Lienzo,
  cafetera: Cafetera,
  candado: Candado,
  relojDeArena: RelojDeArena,
  puerta: Puerta,
  valla: Valla,
} as const satisfies Record<Dibujo, ComponentType>;
