import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import type { Complemento } from './complementos';
import type { Peinado } from './peinados';

interface Aspecto {
  piel: string;
  pelo: string;
  peinado: Peinado;
  complemento: Complemento;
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
  coordinacion: { piel: PIEL.morena, pelo: PELO.negro, peinado: 'corto', complemento: 'taza' },
  salud: { piel: PIEL.clara, pelo: PELO.castanioRojizo, peinado: 'melena', complemento: 'flor' },
  estudios: { piel: PIEL.oscura, pelo: PELO.negro, peinado: 'rizado', complemento: 'gafas' },
  correo: { piel: PIEL.clara, pelo: PELO.castanio, peinado: 'melenaCorta', complemento: 'sobre' },
  gestiones: {
    piel: PIEL.morena,
    pelo: PELO.negro,
    peinado: 'dePunta',
    complemento: 'auriculares',
  },
  hogar: { piel: PIEL.clara, pelo: PELO.castanio, peinado: 'conMonio', complemento: 'reloj' },
  gastos: { piel: PIEL.morena, pelo: PELO.negro, peinado: 'ondulado', complemento: 'visera' },
  creativos: {
    piel: PIEL.clara,
    pelo: PELO.castanioOscuro,
    peinado: 'conColeta',
    complemento: 'pincel',
  },
  mascota: { piel: PIEL.morena, pelo: PELO.negro, peinado: 'conFlequillo', complemento: 'correa' },
} as const satisfies Record<Departamento, Aspecto>;
