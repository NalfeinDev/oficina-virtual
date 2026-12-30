import { useState } from 'react';

export function useCopiar(texto: string) {
  const [resultado, setResultado] = useState<'sinCopiar' | 'copiado' | 'noSePuede'>('sinCopiar');

  async function intentarCopiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setResultado('copiado');
    } catch {
      setResultado('noSePuede');
    }
  }

  return { resultado, copiar: () => void intentarCopiar() };
}
