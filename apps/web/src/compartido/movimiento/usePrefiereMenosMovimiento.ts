import { useConsultaDeMedios } from './useConsultaDeMedios';

export function usePrefiereMenosMovimiento(): boolean {
  return useConsultaDeMedios('(prefers-reduced-motion: reduce)');
}
