import type { ComponentType } from 'react';

function Apurado() {
  return (
    <>
      <path d="M51 51q4-4 8-2M73 49q4-2 8 2" />
      <path d="M58 69q8 8 16 0z" className="fill-superficie" />
      <path d="M91 47q-6 8 0 10 6-2 0-10z" className="fill-departamento-estudios stroke-none" />
      <Ojos />
    </>
  );
}

function Despistado() {
  return (
    <>
      <path d="M52 52q4-3 8-1M74 48q4-4 8-1" />
      <path d="M62 71q5 3 9-1" />
      <Ojos mirandoA={2.5} />
    </>
  );
}

function MediaSonrisa() {
  return (
    <>
      <path d="M51 51q4-2 8-1M73 50q4-3 8-1" />
      <path d="M58 70q9 6 16-2" />
      <Ojos />
    </>
  );
}

function Ojos({ mirandoA = 0 }: { mirandoA?: number }) {
  return (
    <g className="fill-tinta stroke-none">
      <circle cx={55 + mirandoA} cy={59 - mirandoA} r="3" />
      <circle cx={77 + mirandoA} cy={59 - mirandoA} r="3" />
    </g>
  );
}

export const EXPRESIONES = {
  apurado: Apurado,
  despistado: Despistado,
  mediaSonrisa: MediaSonrisa,
} as const satisfies Record<string, ComponentType>;

export type Expresion = keyof typeof EXPRESIONES;
