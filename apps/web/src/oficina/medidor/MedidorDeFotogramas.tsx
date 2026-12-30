import { addAfterEffect, addEffect, addTail } from '@react-three/fiber';
import { useEffect, useRef } from 'react';

import { escribirResumen, resumirFotogramas } from './resumen';

const FOTOGRAMAS_QUE_SE_RESUMEN = 60;
const MILISEGUNDOS_ENTRE_TEXTOS = 250;

export function MedidorDeFotogramas() {
  const texto = useRef<HTMLOutputElement>(null);

  useEffect(
    () =>
      medirFotogramas((resumen) => {
        if (texto.current) texto.current.textContent = resumen;
      }),
    [],
  );

  return (
    <output
      ref={texto}
      aria-label="Rendimiento"
      aria-live="off"
      className="pointer-events-none absolute right-4 bottom-4 rounded-lg bg-tinta px-3 py-2 font-mono text-xs text-white"
    >
      Mueve la cámara para medir
    </output>
  );
}

function medirFotogramas(alResumir: (resumen: string) => void): () => void {
  let esperas: number[] = [];
  let trabajos: number[] = [];
  let anterior: number | undefined;
  let empezoElTrabajo = 0;
  let ultimoTexto = 0;

  const resumir = (estaQuieta: boolean) =>
    alResumir(escribirResumen(resumirFotogramas(esperas, trabajos), estaQuieta));

  const dejarDeEmpezar = addEffect((instante) => {
    if (anterior === undefined) [esperas, trabajos] = [[], []];
    else esperas = [...esperas, instante - anterior].slice(-FOTOGRAMAS_QUE_SE_RESUMEN);
    anterior = instante;
    empezoElTrabajo = performance.now();
  });
  const dejarDeAcabar = addAfterEffect((instante) => {
    trabajos = [...trabajos, performance.now() - empezoElTrabajo].slice(-FOTOGRAMAS_QUE_SE_RESUMEN);
    if (instante - ultimoTexto < MILISEGUNDOS_ENTRE_TEXTOS) return;
    ultimoTexto = instante;
    resumir(false);
  });
  const dejarDeParar = addTail(() => {
    anterior = undefined;
    if (esperas.length > 0) resumir(true);
  });

  return () => {
    dejarDeEmpezar();
    dejarDeAcabar();
    dejarDeParar();
  };
}
