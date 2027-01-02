import { useConsultaDeMedios } from './useConsultaDeMedios';

export function useEsEstrecha(): boolean {
  return useConsultaDeMedios('(max-width: 767.98px)');
}
