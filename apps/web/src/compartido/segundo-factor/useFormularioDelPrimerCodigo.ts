import { zodResolver } from '@hookform/resolvers/zod';
import {
  type ConfirmarSegundoFactor,
  esquemaConfirmarSegundoFactor,
} from '@oficina/contratos/acceso/cuenta';
import type { BaseSyntheticEvent } from 'react';
import { useForm } from 'react-hook-form';

import { haRechazadoElCodigo } from '../api/error-de-api';
import { useEnvioDelCodigo } from '../formularios/useEnvioDelCodigo';

interface RespuestasAlConfirmar {
  onSuccess: (resultado: unknown) => void;
  onError: (error: Error) => void;
}

interface Confirmacion {
  mutate: (datos: ConfirmarSegundoFactor, respuestas: RespuestasAlConfirmar) => void;
  isPending: boolean;
  error: Error | null;
}

export function useFormularioDelPrimerCodigo(
  { mutate, isPending, error }: Confirmacion,
  alTerminar: () => void,
) {
  const { control, handleSubmit, setFocus, resetField, formState } = useForm({
    resolver: zodResolver(esquemaConfirmarSegundoFactor),
    defaultValues: { codigo: '' },
  });
  const { errors } = formState;
  const vaciar = () => resetField('codigo');

  const { enviarUnaVez, dejarRepetir, alFallar } = useEnvioDelCodigo({
    vaciar,
    volverAlCampo: () => setFocus('codigo', { shouldSelect: true }),
  });

  const acabar = (resultado: unknown) => {
    if (resultado) alTerminar();
    else dejarRepetir();
  };

  return {
    control,
    vaciar,
    enviar: (evento?: BaseSyntheticEvent) =>
      void handleSubmit((datos) =>
        enviarUnaVez(() => mutate(datos, { onSuccess: acabar, onError: alFallar })),
      )(evento),
    estaEnviando: isPending,
    haFallado: haRechazadoElCodigo(error),
    errorDelCodigo: errors.codigo?.message,
    errorGeneral: error,
  };
}
