import { useConsultaDeMedios } from './useConsultaDeMedios';

export function useEsBaja(): boolean {
  return useConsultaDeMedios('(max-height: 50rem)');
}
