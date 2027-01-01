export const GESTO = {
  taparse: { bajarEnMs: 150, subirEnMs: 300 },
  destaparse: { bajarEnMs: 180, subirEnMs: 370 },
  fundidoEnMs: 90,
  respiracionEnMs: 4000,
  abajo: 'translateY(14px) scale(1.03, 0.95)',
  arriba: 'translateY(0) scale(1, 1)',
  ritmoAlBajar: 'cubic-bezier(0.45, 0, 0.55, 1)',
  ritmoAlSubir: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const;
