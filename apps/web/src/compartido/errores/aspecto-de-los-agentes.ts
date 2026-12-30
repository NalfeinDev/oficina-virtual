import type { Departamento } from '@oficina/contratos/departamentos/departamento';

interface Aspecto {
  piel: string;
  pelo: string;
}

const PIEL = {
  clara: 'var(--color-piel-clara)',
  morena: 'var(--color-piel-morena)',
  oscura: 'var(--color-piel-oscura)',
};
const PELO = {
  negro: 'var(--color-pelo-negro)',
  castanio: 'var(--color-pelo-castanio)',
  castanioOscuro: 'var(--color-pelo-castanio-oscuro)',
  castanioRojizo: 'var(--color-pelo-castanio-rojizo)',
};

export const ASPECTO_DE_LOS_AGENTES = {
  coordinacion: { piel: PIEL.morena, pelo: PELO.negro },
  salud: { piel: PIEL.clara, pelo: PELO.castanioRojizo },
  estudios: { piel: PIEL.oscura, pelo: PELO.negro },
  correo: { piel: PIEL.clara, pelo: PELO.castanio },
  gestiones: { piel: PIEL.morena, pelo: PELO.negro },
  hogar: { piel: PIEL.clara, pelo: PELO.castanio },
  gastos: { piel: PIEL.morena, pelo: PELO.negro },
  creativos: { piel: PIEL.clara, pelo: PELO.castanioOscuro },
  mascota: { piel: PIEL.morena, pelo: PELO.negro },
} as const satisfies Record<Departamento, Aspecto>;
