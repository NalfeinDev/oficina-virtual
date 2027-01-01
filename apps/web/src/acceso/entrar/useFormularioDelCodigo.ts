import { zodResolver } from '@hookform/resolvers/zod';
import { esquemaCodigo } from '@oficina/contratos/acceso/codigo';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import { tieneCodigo } from '../../compartido/api/error-de-api';
import { useEnviarCodigo } from '../acceso.consultas';
import type { MedioDelCodigo } from '../CampoDelCodigo';

interface Destinos {
  irALaOficina: () => void;
  avisarDeQueHaCaducado: () => void;
}

export function useFormularioDelCodigo({ irALaOficina, avisarDeQueHaCaducado }: Destinos) {
  const [medio, setMedio] = useState<MedioDelCodigo>('movil');
  const { register, handleSubmit, setFocus, resetField, formState } = useForm({
    resolver: zodResolver(esquemaCodigo),
    defaultValues: { codigo: '', confiar: false },
  });
  const { errors } = formState;
  const { mutate, isPending, error, reset } = useEnviarCodigo();

  useEffect(() => setFocus('codigo'), [setFocus]);

  const enviar = handleSubmit((datos) =>
    mutate(datos, {
      onSuccess: irALaOficina,
      onError: (fallo) => {
        if (haCaducado(fallo)) avisarDeQueHaCaducado();
        else setFocus('codigo', { shouldSelect: true });
      },
    }),
  );

  function cambiarDeMedio() {
    resetField('codigo');
    reset();
    setMedio(medio === 'movil' ? 'recuperacion' : 'movil');
    setFocus('codigo');
  }

  return {
    register,
    errors,
    enviar,
    estaEnviando: isPending,
    error: haCaducado(error) ? null : error,
    olvidarError: reset,
    medio,
    cambiarDeMedio,
  };
}

function haCaducado(error: unknown): boolean {
  return tieneCodigo(error, 'PASO_CADUCADO');
}
