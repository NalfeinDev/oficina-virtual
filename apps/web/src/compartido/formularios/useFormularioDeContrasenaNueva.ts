import { zodResolver } from '@hookform/resolvers/zod';
import { type CambiarContrasena, esquemaCambiarContrasena } from '@oficina/contratos/acceso/cuenta';
import { useForm } from 'react-hook-form';

import { leerErrorDelCampo } from '../api/contar-fallos';

interface Guardado {
  mutate: (datos: CambiarContrasena, opciones: { onError: () => void }) => void;
  isPending: boolean;
  error: Error | null;
}

export function useFormularioDeContrasenaNueva({ mutate, isPending, error }: Guardado) {
  const { control, handleSubmit, setFocus, formState } = useForm({
    resolver: zodResolver(esquemaCambiarContrasena),
    defaultValues: { contrasena: '' },
  });
  const { errors } = formState;
  const rechazo = leerErrorDelCampo(error, 'contrasena');

  return {
    control,
    enviar: handleSubmit((datos) =>
      mutate(datos, { onError: () => setFocus('contrasena', { shouldSelect: true }) }),
    ),
    setFocus,
    estaEnviando: isPending,
    errorDeLaContrasena: errors.contrasena?.message ?? rechazo,
    errorGeneral: rechazo ? null : error,
  };
}
