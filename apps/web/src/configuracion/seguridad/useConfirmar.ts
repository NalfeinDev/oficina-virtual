import { useRef, useState } from 'react';

interface Accion<Asunto> {
  mutate: (asunto: Asunto, opciones: { onSuccess: () => void }) => void;
  reset: () => void;
  isPending: boolean;
  error: Error | null;
}

export function useConfirmar<Asunto, Destino extends HTMLElement = HTMLHeadingElement>(
  accion: Accion<Asunto>,
) {
  const titulo = useRef<Destino>(null);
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
    accion.mutate(asunto, { onSuccess: terminar });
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
