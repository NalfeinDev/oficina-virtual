import { type RefObject, use, useEffect, useEffectEvent } from 'react';

import { ContextoDeMover } from '../mover/ContextoDeMover';

const PX_DEL_BORDE = 16;
export const MS_EN_EL_BORDE = 800;

type Sentido = 1 | -1;

export function useBordesDelMes(
  tabla: RefObject<HTMLElement | null>,
  alPasar: (sentido: Sentido) => void,
) {
  const { motor } = use(ContextoDeMover);
  const pasar = useEffectEvent(alPasar);

  useEffect(() => {
    if (!motor) return undefined;
    let borde: Sentido | undefined;
    let espera: ReturnType<typeof setInterval> | undefined;
    const acercarseA = (nuevo: Sentido | undefined) => {
      if (nuevo === borde) return;
      borde = nuevo;
      clearInterval(espera);
      if (nuevo) espera = setInterval(() => pasar(nuevo), MS_EN_EL_BORDE);
    };
    const dejarDeVigilar = motor.monitorForElements({
      onDrag: ({ location }) => acercarseA(leerBorde(tabla.current, location.current.input)),
      onDrop: () => acercarseA(undefined),
    });
    return () => {
      acercarseA(undefined);
      dejarDeVigilar();
    };
  }, [motor, tabla]);
}

function leerBorde(
  tabla: HTMLElement | null,
  { clientX, clientY }: { clientX: number; clientY: number },
): Sentido | undefined {
  const caja = tabla?.getBoundingClientRect();
  if (!caja || clientY < caja.top || clientY > caja.bottom) return undefined;
  if (Math.abs(clientX - caja.left) <= PX_DEL_BORDE) return -1;
  if (Math.abs(clientX - caja.right) <= PX_DEL_BORDE) return 1;
  return undefined;
}
