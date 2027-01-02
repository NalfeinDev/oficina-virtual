import { use, useEffect, useEffectEvent } from 'react';

import { ContextoDeMover } from './ContextoDeMover';

export type Sentido = 1 | -1;

export interface Punto {
  clientX: number;
  clientY: number;
}

interface EnElBorde {
  cada: number;
  leer: (punto: Punto) => Sentido | undefined;
  hacer: (sentido: Sentido) => void;
}

export function useEnElBorde({ cada, leer, hacer }: EnElBorde) {
  const { motor } = use(ContextoDeMover);
  const leerBorde = useEffectEvent(leer);
  const repetir = useEffectEvent(hacer);

  useEffect(() => {
    if (!motor) return undefined;
    let borde: Sentido | undefined;
    let espera: ReturnType<typeof setInterval> | undefined;
    const acercarseA = (nuevo: Sentido | undefined) => {
      if (nuevo === borde) return;
      borde = nuevo;
      clearInterval(espera);
      if (nuevo) espera = setInterval(() => repetir(nuevo), cada);
    };
    const dejarDeVigilar = motor.monitorForElements({
      onDrag: ({ location }) => acercarseA(leerBorde(location.current.input)),
      onDrop: () => acercarseA(undefined),
    });
    return () => {
      acercarseA(undefined);
      dejarDeVigilar();
    };
  }, [motor, cada]);
}
