import { useMutation } from '@tanstack/react-query';

import { identificarse } from './identificacion.api';

export function useIdentificarse() {
  return useMutation({ mutationFn: identificarse, gcTime: 0 });
}
