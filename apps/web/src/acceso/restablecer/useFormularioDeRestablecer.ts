import { zodResolver } from '@hookform/resolvers/zod';
import { esquemaRestablecer } from '@oficina/contratos/acceso/cuenta';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { leerErrorDelCampo, redactarError } from '../../compartido/api/contar-fallos';
import { tieneCodigo } from '../../compartido/api/error-de-api';
import { useRestablecer } from '../acceso.consultas';
import type { MedioDelCodigo } from '../CampoDelCodigo';

const esquemaFormulario = esquemaRestablecer.omit({ secreto: true });

export function useFormularioDeRestablecer(secreto: string, alTerminar: () => void) {
  const [medio, setMedio] = useState<MedioDelCodigo>('movil');
  const { register, handleSubmit, setFocus, resetField, formState } = useForm({
    resolver: zodResolver(esquemaFormulario),
    defaultValues: { contrasena: '', codigo: '' },
  });
  const { errors } = formState;
  const { mutate, isPending, error, reset } = useRestablecer();
  const rechazoDeLaContrasena = leerErrorDelCampo(error, 'contrasena');
  const rechazoDelCodigo = tieneCodigo(error, 'CODIGO_NO_VALIDO')
    ? redactarError(error)
    : undefined;

  const enviar = handleSubmit((datos) =>
    mutate(
      { ...datos, secreto },
      {
        onSuccess: alTerminar,
        onError: (fallo) => {
          const campo = leerErrorDelCampo(fallo, 'contrasena') ? 'contrasena' : 'codigo';
          setFocus(campo, { shouldSelect: true });
        },
      },
    ),
  );

  function cambiarDeMedio() {
    resetField('codigo');
    reset();
    setMedio(medio === 'movil' ? 'recuperacion' : 'movil');
    setFocus('codigo');
  }

  return {
    register,
    enviar,
    estaEnviando: isPending,
    errorDeLaContrasena: errors.contrasena?.message ?? rechazoDeLaContrasena,
    errorDelCodigo: errors.codigo?.message ?? rechazoDelCodigo,
    errorGeneral: rechazoDeLaContrasena || rechazoDelCodigo ? null : error,
    olvidarError: reset,
    medio,
    cambiarDeMedio,
  };
}
