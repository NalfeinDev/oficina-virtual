import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { type PointerEvent, type RefObject, useEffect, useRef, useState } from 'react';

const PIXELES_PARA_SUBIR_O_BAJAR = 24;

interface Arrastre {
  desdeY: number;
  alto: number;
}

export function useSubirElPanel(
  panel: RefObject<HTMLElement | null>,
  elegido: Departamento | undefined,
) {
  const [subido, setSubido] = useState<Departamento>();
  if (subido && subido !== elegido) setSubido(undefined);
  const estaSubido = subido !== undefined;
  const [contenido, setContenido] = useState<HTMLElement | null>(null);
  const noCabe = useNoCabe(contenido);
  const arrastre = useRef<Arrastre>(undefined);
  const haArrastrado = useRef(false);
  const [altoAlArrastrar, setAltoAlArrastrar] = useState<number>();

  const empezar = (evento: PointerEvent<HTMLElement>) => {
    if (!panel.current) return;
    evento.currentTarget.setPointerCapture(evento.pointerId);
    haArrastrado.current = false;
    arrastre.current = { desdeY: evento.clientY, alto: panel.current.offsetHeight };
  };

  const mover = ({ clientY }: PointerEvent) => {
    if (!arrastre.current) return;
    const { desdeY, alto } = arrastre.current;
    setAltoAlArrastrar(alto + desdeY - clientY);
  };

  const soltar = ({ clientY }: PointerEvent) => {
    if (!arrastre.current) return;
    const recorrido = arrastre.current.desdeY - clientY;
    arrastre.current = undefined;
    setAltoAlArrastrar(undefined);
    if (Math.abs(recorrido) < PIXELES_PARA_SUBIR_O_BAJAR) return;
    haArrastrado.current = true;
    setSubido(recorrido > 0 ? elegido : undefined);
  };

  const pulsar = () => {
    if (!haArrastrado.current) setSubido(estaSubido ? undefined : elegido);
    haArrastrado.current = false;
  };

  return {
    contenido: setContenido,
    estaSubido,
    altoAlArrastrar,
    hayTirador: noCabe || estaSubido,
    tirador: {
      onPointerDown: empezar,
      onPointerMove: mover,
      onPointerUp: soltar,
      onPointerCancel: soltar,
      onClick: pulsar,
    },
  };
}

function useNoCabe(contenido: HTMLElement | null): boolean {
  const [noCabe, setNoCabe] = useState(false);

  useEffect(() => {
    if (!contenido) return undefined;
    const observador = new ResizeObserver(() =>
      setNoCabe(contenido.scrollHeight > contenido.clientHeight),
    );
    observador.observe(contenido);
    if (contenido.firstElementChild) observador.observe(contenido.firstElementChild);
    return () => observador.disconnect();
  }, [contenido]);

  return noCabe;
}
