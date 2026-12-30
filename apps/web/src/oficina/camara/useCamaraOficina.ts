import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { useThree } from '@react-three/fiber';
import { type RefObject, useLayoutEffect, useRef, useState } from 'react';

import { calcularCentroDeZona } from '../configuracion/plano';
import { useGestosDeCamara } from './useGestosDeCamara';
import { useMovimientoDeCamara } from './useMovimientoDeCamara';
import { useTecladoDeCamara } from './useTecladoDeCamara';
import { VistaDeLaOficina } from './vista';

export interface OpcionesDeLaCamara {
  elegido: Departamento | undefined;
  claveDelViaje: string;
  tapadoALaIzquierda: number;
  zonaConFoco: RefObject<HTMLElement | null>;
  alVerTodo: () => void;
}

export function useCamaraOficina(opciones: OpcionesDeLaCamara): void {
  const { elegido, claveDelViaje, tapadoALaIzquierda, zonaConFoco, alVerTodo } = opciones;
  const ultimoViaje = useRef<string>(undefined);
  const [vista] = useState(() => new VistaDeLaOficina());
  const leerEstado = useThree(({ get }) => get);
  const tamanio = useThree(({ size }) => size);

  useLayoutEffect(() => {
    vista.adaptarALaVentana(tamanio, tapadoALaIzquierda);
    leerEstado().invalidate();
  }, [vista, tamanio, tapadoALaIzquierda, leerEstado]);

  useLayoutEffect(() => {
    if (ultimoViaje.current === claveDelViaje) return;
    ultimoViaje.current = claveDelViaje;
    if (elegido) vista.enfocar(calcularCentroDeZona(elegido));
    else vista.verTodo();
    leerEstado().invalidate();
  }, [vista, elegido, claveDelViaje, leerEstado]);

  useGestosDeCamara(vista);
  const teclado = useTecladoDeCamara(vista, zonaConFoco, alVerTodo);
  useMovimientoDeCamara(vista, teclado);
}
