import { zodResolver } from '@hookform/resolvers/zod';
import { esquemaTerminarAlta } from '@oficina/contratos/acceso/alta';
import type { BaseSyntheticEvent } from 'react';
import { useForm } from 'react-hook-form';

import { haRechazadoElCodigo } from '../../compartido/api/error-de-api';
import type { useTerminarAlta } from '../acceso.consultas';
import { useEnvioDelCodigo } from '../../compartido/formularios/useEnvioDelCodigo';

export function useFormularioDelPrimerCodigo(
  { mutate, isPending, error }: ReturnType<typeof useTerminarAlta>,
  alTerminar: () => void,
) {
  const { control, handleSubmit, setFocus, resetField, formState } = useForm({
    resolver: zodResolver(esquemaTerminarAlta),
    defaultValues: { codigo: '' },
  });
  const { errors } = formState;

  const { enviarUnaVez, alFallar } = useEnvioDelCodigo({
    vaciar: () => resetField('codigo'),
    volverAlCampo: () => setFocus('codigo', { shouldSelect: true }),
  });

  return {
    control,
    enviar: (evento?: BaseSyntheticEvent) =>
      void handleSubmit((datos) =>
        enviarUnaVez(() => mutate(datos, { onSuccess: alTerminar, onError: alFallar })),
      )(evento),
    estaEnviando: isPending,
    haFallado: haRechazadoElCodigo(error),
    errorDelCodigo: errors.codigo?.message,
    errorGeneral: error,
  };
}
