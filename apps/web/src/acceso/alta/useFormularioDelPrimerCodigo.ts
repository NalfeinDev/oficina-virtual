import { zodResolver } from '@hookform/resolvers/zod';
import { esquemaTerminarAlta } from '@oficina/contratos/acceso/alta';
import { useForm } from 'react-hook-form';

import type { useTerminarAlta } from '../acceso.consultas';
import { quitarSeparadores } from './clave-del-codigo';

export function useFormularioDelPrimerCodigo(
  { mutate, isPending, error }: ReturnType<typeof useTerminarAlta>,
  alTerminar: () => void,
) {
  const { register, handleSubmit, setFocus, formState } = useForm({
    resolver: zodResolver(esquemaTerminarAlta),
    defaultValues: { codigo: '' },
  });
  const { errors } = formState;

  return {
    campoDelCodigo: register('codigo', { setValueAs: quitarSeparadores }),
    enviar: handleSubmit((datos) =>
      mutate(datos, {
        onSuccess: alTerminar,
        onError: () => setFocus('codigo', { shouldSelect: true }),
      }),
    ),
    estaEnviando: isPending,
    errorDelCodigo: errors.codigo?.message,
    errorGeneral: error,
  };
}
