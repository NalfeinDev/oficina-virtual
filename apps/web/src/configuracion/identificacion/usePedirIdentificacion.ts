import { useRef, useState } from 'react';

type Responder = (seHaIdentificado: boolean) => void;

export function usePedirIdentificacion() {
  const esperando = useRef<Responder[]>([]);
  const [estaAbierto, setEstaAbierto] = useState(false);

  return {
    estaAbierto,
    pedir: () =>
      new Promise<boolean>((responder) => {
        esperando.current.push(responder);
        setEstaAbierto(true);
      }),
    terminar: (seHaIdentificado: boolean) => {
      for (const responder of esperando.current.splice(0)) responder(seHaIdentificado);
      setEstaAbierto(false);
    },
  };
}
