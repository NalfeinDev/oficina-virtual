import { zodResolver } from '@hookform/resolvers/zod';
import { esquemaEntrar } from '@oficina/contratos/acceso/entrar';
import { useForm } from 'react-hook-form';

import { useEnviarContrasena } from '../acceso.consultas';

interface Destinos {
  irAlCodigo: () => void;
  irALaOficina: () => void;
}

export function useFormularioDeContrasena({ irAlCodigo, irALaOficina }: Destinos) {
  const { register, handleSubmit, setFocus, resetField, formState } = useForm({
    resolver: zodResolver(esquemaEntrar),
    defaultValues: { correo: '', contrasena: '' },
  });
  const { errors } = formState;
  const { mutate, isPending, error, reset } = useEnviarContrasena();

  const enviar = handleSubmit((datos) =>
    mutate(datos, {
      onSuccess: ({ siguiente }) => {
        resetField('contrasena');
        if (siguiente === 'codigo') irAlCodigo();
        else irALaOficina();
      },
      onError: () => setFocus('contrasena', { shouldSelect: true }),
    }),
  );

  return { register, errors, enviar, estaEnviando: isPending, error, olvidarError: reset };
}
