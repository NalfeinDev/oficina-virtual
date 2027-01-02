import { useConsultaDeMedios } from './useConsultaDeMedios';

export function useCabeDeLado(): boolean {
  return useConsultaDeMedios('(min-width: 900px)');
}
