import type { ComponentType } from 'react';

const BORDE = 'stroke-tinta-suave stroke-2';

function Taza() {
  return (
    <g strokeLinecap="round">
      <path d="M88 93h3a4 4 0 0 1 0 8h-3" className={`fill-none ${BORDE}`} />
      <path
        d="M73 89h15v12a4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4z"
        className={`fill-superficie ${BORDE}`}
      />
      <path d="M78 85q-2-2 0-4M84 85q-2-2 0-4" className="fill-none stroke-superficie stroke-2" />
    </g>
  );
}

function Flor() {
  return (
    <g>
      <g className="fill-departamento-correo">
        <circle cx="90" cy="22" r="5" />
        <circle cx="96" cy="27" r="5" />
        <circle cx="94" cy="34" r="5" />
        <circle cx="86" cy="34" r="5" />
        <circle cx="84" cy="27" r="5" />
      </g>
      <circle cx="90" cy="28" r="4" className="fill-departamento-hogar" />
    </g>
  );
}

function Gafas() {
  return (
    <g className="fill-superficie/40 stroke-tinta stroke-2">
      <circle cx="55" cy="58" r="8" />
      <circle cx="77" cy="58" r="8" />
      <path d="M63 57q3-2 6 0M47 57l-9-2M85 57l9-2" className="fill-none" />
    </g>
  );
}

function Sobre() {
  return (
    <g strokeLinejoin="round" className={`fill-superficie ${BORDE}`}>
      <rect x="52" y="89" width="28" height="18" rx="2" />
      <path d="M53 90l13 10 13-10" className="fill-none" />
    </g>
  );
}

function Auriculares() {
  return (
    <g>
      <path d="M33 54V46a33 33 0 0 1 66 0v8" className="fill-none stroke-tinta-suave stroke-4" />
      <rect x="27" y="48" width="11" height="20" rx="5" className="fill-departamento-hogar" />
      <rect x="94" y="48" width="11" height="20" rx="5" className="fill-departamento-hogar" />
    </g>
  );
}

function Reloj({ piel }: { piel: string }) {
  return (
    <g>
      <rect x="77" y="80" width="13" height="30" rx="6.5" fill={piel} />
      <rect x="76" y="93" width="15" height="7" rx="2" className="fill-tinta-suave" />
      <circle cx="83.5" cy="96.5" r="6" className={`fill-superficie ${BORDE}`} />
      <path d="M83.5 93.5v3h2" className="fill-none stroke-tinta" strokeLinecap="round" />
    </g>
  );
}

function Visera() {
  return (
    <g className="fill-madera stroke-mueble-madera stroke-2" strokeLinejoin="round">
      <path d="M34 40a32 26 0 0 1 64 0z" />
      <path d="M58 40h46a6 6 0 0 1 6 6H66a8 8 0 0 1-8-6z" />
    </g>
  );
}

function Pincel({ piel }: { piel: string }) {
  return (
    <g>
      <path d="M80 107l12-24" className="stroke-mueble-madera stroke-3" strokeLinecap="round" />
      <path d="M90 84q0-8 7-11 2 8-3 13z" className="fill-departamento-estudios" />
      <circle cx="84" cy="100" r="6" fill={piel} />
    </g>
  );
}

function Correa({ piel }: { piel: string }) {
  return (
    <g>
      <path
        d="M84 97q10 20 26 11"
        className="fill-none stroke-departamento-salud stroke-3"
        strokeLinecap="round"
      />
      <circle cx="84" cy="96" r="6" fill={piel} />
    </g>
  );
}

export const COMPLEMENTOS = {
  taza: Taza,
  flor: Flor,
  gafas: Gafas,
  sobre: Sobre,
  auriculares: Auriculares,
  reloj: Reloj,
  visera: Visera,
  pincel: Pincel,
  correa: Correa,
} as const satisfies Record<string, ComponentType<{ piel: string }>>;

export type Complemento = keyof typeof COMPLEMENTOS;
