import { useSyncExternalStore } from 'react';

import { leerMomento, type Momento } from '@oficina/contratos/comun/dias';

const MS_ENTRE_MIRADAS = 20_000;
const SEPARADOR = ' ';

export function useMomento(): Momento {
  const [dia = '', hora = ''] = useSyncExternalStore(suscribirse, escribirMomento).split(SEPARADOR);
  return { dia, hora };
}

function escribirMomento(): string {
  const { dia, hora } = leerMomento(new Date());
  return `${dia}${SEPARADOR}${hora}`;
}

function suscribirse(alCambiar: () => void): () => void {
  const reloj = setInterval(alCambiar, MS_ENTRE_MIRADAS);
  return () => clearInterval(reloj);
}
