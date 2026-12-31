import { zodResolver } from '@hookform/resolvers/zod';
import { esquemaElegirContrasena } from '@oficina/contratos/acceso/alta';
import { useForm } from 'react-hook-form';

import { leerErrorDelCampo } from '../../compartido/api/contar-fallos';
import type { useElegirContrasena } from '../acceso.consultas';

export function useFormularioDeContrasenaNueva({
  mutate,
  isPending,
  error,
}: ReturnType<typeof useElegirContrasena>) {
  const { register, handleSubmit, setFocus, formState } = useForm({
    resolver: zodResolver(esquemaElegirContrasena),
    defaultValues: { contrasena: '' },
  });
  const { errors } = formState;
  const rechazo = leerErrorDelCampo(error, 'contrasena');

  return {
    register,
    enviar: handleSubmit((datos) =>
      mutate(datos, { onError: () => setFocus('contrasena', { shouldSelect: true }) }),
    ),
    estaEnviando: isPending,
    errorDeLaContrasena: errors.contrasena?.message ?? rechazo,
    errorGeneral: rechazo ? null : error,
  };
}
