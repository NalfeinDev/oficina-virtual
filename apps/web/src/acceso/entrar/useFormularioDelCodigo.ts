import { zodResolver } from '@hookform/resolvers/zod';
import { esquemaCodigo } from '@oficina/contratos/acceso/codigo';
import { type BaseSyntheticEvent, useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { haRechazadoElCodigo, tieneCodigo } from '../../compartido/api/error-de-api';
import { useEnviarCodigo } from '../acceso.consultas';
import { useMedioDelCodigo } from '../../compartido/formularios/useMedioDelCodigo';
import { useEnvioDelCodigo } from '../../compartido/formularios/useEnvioDelCodigo';

interface Destinos {
  irALaOficina: () => void;
  contarQueHaUsadoUnCodigo: () => void;
  avisarDeQueHaCaducado: () => void;
}

export function useFormularioDelCodigo({
  irALaOficina,
  contarQueHaUsadoUnCodigo,
  avisarDeQueHaCaducado,
}: Destinos) {
  const { medio, cambiarDeMedio } = useMedioDelCodigo();
  const { control, register, handleSubmit, setFocus, resetField, formState } = useForm({
    resolver: zodResolver(esquemaCodigo),
    defaultValues: { codigo: '', confiar: false },
  });
  const { errors } = formState;
  const { mutate, isPending, error, reset } = useEnviarCodigo();

  useEffect(() => setFocus('codigo'), [setFocus]);

  const { enviarUnaVez, alFallar } = useEnvioDelCodigo({
    vaciar: () => {
      if (medio === 'movil') resetField('codigo');
    },
    volverAlCampo: () => setFocus('codigo', { shouldSelect: true }),
  });

  const enviar = (evento?: BaseSyntheticEvent) =>
    void handleSubmit((datos) =>
      enviarUnaVez(() =>
        mutate(datos, {
          onSuccess: medio === 'recuperacion' ? contarQueHaUsadoUnCodigo : irALaOficina,
          onError: (fallo) => {
            if (haCaducado(fallo)) avisarDeQueHaCaducado();
            else alFallar(fallo);
          },
        }),
      ),
    )(evento);

  return {
    control,
    register,
    errors,
    enviar,
    estaEnviando: isPending,
    haFallado: haRechazadoElCodigo(error),
    error: haCaducado(error) ? null : error,
    olvidarError: reset,
    medio,
    cambiarDeMedio: () =>
      cambiarDeMedio({
        olvidarLoEscrito: () => {
          resetField('codigo');
          reset();
        },
        enfocar: () => setFocus('codigo'),
      }),
  };
}

function haCaducado(error: unknown): boolean {
  return tieneCodigo(error, 'PASO_CADUCADO');
}
