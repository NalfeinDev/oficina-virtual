import { useQuery } from '@tanstack/react-query';

export type Motor = typeof import('./motor');

export function useMotor(): Motor | undefined {
  return useQuery<Motor>({
    queryKey: ['tareas', 'motor de arrastrar'],
    queryFn: () => import('./motor'),
    staleTime: Infinity,
    gcTime: Infinity,
    structuralSharing: false,
  }).data;
}
