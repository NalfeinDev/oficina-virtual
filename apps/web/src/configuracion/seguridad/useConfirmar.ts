import { useRef, useState } from 'react';

interface Accion<Dato> {
  mutate: (dato: Dato, opciones: { onSuccess: () => void }) => void;
  reset: () => void;
  isPending: boolean;
  error: Error | null;
}

export function useConfirmar<Asunto, Dato>(
  accion: Accion<Dato>,
  elegirDato: (asunto: Asunto) => Dato,
) {
  const titulo = useRef<HTMLHeadingElement>(null);
  const [asunto, setAsunto] = useState<Asunto>();
  const [estaAbierto, setEstaAbierto] = useState(false);
  const [haTerminado, setHaTerminado] = useState(false);

  const preguntar = (nuevo: Asunto) => {
    accion.reset();
    setAsunto(nuevo);
    setHaTerminado(false);
    setEstaAbierto(true);
  };

  const terminar = () => {
    setHaTerminado(true);
    setEstaAbierto(false);
  };

  const confirmar = () => {
    if (asunto === undefined) return;
    accion.mutate(elegirDato(asunto), { onSuccess: terminar });
  };

  return {
    titulo,
    asunto,
    preguntar,
    dialogo: {
      estaAbierto,
      estaCargando: accion.isPending,
      error: accion.error,
      focoAlTerminar: haTerminado ? titulo : undefined,
      alConfirmar: confirmar,
      alCerrar: () => setEstaAbierto(false),
    },
  };
}
