import { zodResolver } from '@hookform/resolvers/zod';
import { esquemaIdentificarse } from '@oficina/contratos/acceso/cuenta';
import type { BaseSyntheticEvent } from 'react';
import { useForm } from 'react-hook-form';

import { describirFallo, redactarError } from '../../compartido/api/contar-fallos';
import { haRechazadoElCodigo, tieneCodigo } from '../../compartido/api/error-de-api';
import { useEnvioDelCodigo } from '../../compartido/formularios/useEnvioDelCodigo';
import { useMedioDelCodigo } from '../../compartido/formularios/useMedioDelCodigo';
import { useIdentificarse } from './useIdentificarse';

interface AlIdentificarse {
  alIdentificarse: () => void;
  antesDeVolverALaContrasena?: () => void;
}

export function useFormularioDeIdentificarse({
  alIdentificarse,
  antesDeVolverALaContrasena,
}: AlIdentificarse) {
  const { medio, cambiarDeMedio } = useMedioDelCodigo();
  const { control, register, handleSubmit, setFocus, resetField, trigger, formState } = useForm({
    resolver: zodResolver(esquemaIdentificarse),
    defaultValues: { contrasena: '', codigo: '' },
  });
  const { errors } = formState;
  const { mutate, isPending, error, reset } = useIdentificarse();
  const yaSeHaUsado = tieneCodigo(error, 'CODIGO_YA_USADO');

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
          onSuccess: alIdentificarse,
          onError: (fallo) => {
            alFallar(fallo);
            if (tieneCodigo(fallo, 'IDENTIFICACION_NO_VALIDA')) {
              antesDeVolverALaContrasena?.();
              setFocus('contrasena', { shouldSelect: true });
            }
          },
        }),
      ),
    )(evento);

  return {
    control,
    register,
    enviar,
    comprobarLaContrasena: () => trigger('contrasena', { shouldFocus: true }),
    irAlCodigo: () => setFocus('codigo'),
    estaEnviando: isPending,
    haFallado: haRechazadoElCodigo(error),
    errorDeLaContrasena: errors.contrasena?.message,
    errorDelCodigo: errors.codigo?.message ?? (yaSeHaUsado ? redactarError(error) : undefined),
    errorGeneral: yaSeHaUsado ? null : error,
    esperaEnSegundos: error ? describirFallo(error).esperaEnSegundos : undefined,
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
