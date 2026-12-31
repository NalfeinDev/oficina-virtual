const PAPEL = 'fill-superficie stroke-tinta-suave stroke-2';
const TRAZO = 'fill-none stroke-tinta-suave stroke-2';

export function Cafetera() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <rect x="122" y="40" width="56" height="70" rx="6" className={PAPEL} />
      <path d="M122 58h56M134 72h32v28h-32zM150 72v6" className={TRAZO} />
      <circle cx="134" cy="49" r="3" className="fill-departamento-salud" />
      <path d="M146 49h22" className={TRAZO} />
      <path d="M142 32q-5-5 0-10M158 32q5-5 0-10" className={TRAZO} strokeDasharray="4 4" />
    </g>
  );
}

export function Candado() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M134 66V52a16 16 0 0 1 32 0v14" className={TRAZO} />
      <rect
        x="124"
        y="66"
        width="52"
        height="42"
        rx="8"
        className="fill-madera stroke-mueble-madera stroke-2"
      />
      <circle cx="150" cy="83" r="5" className="fill-tinta-suave" />
      <path d="M150 86v9" className="stroke-tinta-suave stroke-3" />
    </g>
  );
}

export function RelojDeArena() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M132 34h36c0 22-14 26-14 36s14 14 14 36h-36c0-22 14-26 14-36s-14-14-14-36z"
        className={PAPEL}
      />
      <path
        d="M139 50h22q-3 8-11 15-8-7-11-15zM137 102q3-12 13-14 10 2 13 14z"
        className="fill-madera"
      />
      <path d="M150 68v16" className={TRAZO} strokeDasharray="2 5" />
      <path d="M126 34h48M126 107h48" className="stroke-mueble-madera stroke-5" />
    </g>
  );
}

export function Puerta() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M126 110V34a6 6 0 0 1 6-6h36a6 6 0 0 1 6 6v76z"
        className="fill-madera stroke-mueble-madera stroke-2"
      />
      <path
        d="M134 38h32v24h-32zM134 72h32v26h-32z"
        className="fill-none stroke-mueble-madera stroke-2"
      />
      <circle cx="167" cy="67" r="3" className="fill-tinta-suave" />
    </g>
  );
}

export function Valla() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M124 60v50M176 60v50" className="stroke-mueble-madera stroke-5" />
      <rect
        x="114"
        y="52"
        width="72"
        height="20"
        rx="5"
        className="fill-madera stroke-mueble-madera stroke-2"
      />
      <path
        d="M130 54l-10 16M150 54l-10 16M170 54l-10 16M184 58l-7 12"
        className="stroke-mueble-madera stroke-4"
      />
      <path d="M124 90h52" className="stroke-mueble-madera stroke-4" />
      <circle cx="150" cy="42" r="7" className="fill-departamento-hogar" />
    </g>
  );
}
