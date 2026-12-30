import { useFrame, useThree } from '@react-three/fiber';
import { type RefObject, useImperativeHandle, useLayoutEffect, useState } from 'react';
import { type Camera, OrthographicCamera } from 'three';

import { usePrefiereMenosMovimiento } from '../../compartido/movimiento/usePrefiereMenosMovimiento';
import { escucharGestos } from './gestos';
import { crearNitidez } from './nitidez';
import { crearReloj } from './reloj';
import { VistaDeLaOficina } from './vista';

const ANTES_QUE_LOS_ROTULOS = -1;

export interface MandoDeLaCamara {
  verTodo: () => void;
}

export function Camara({ mando }: { mando: RefObject<MandoDeLaCamara | null> }) {
  const [vista] = useState(() => new VistaDeLaOficina());
  const [medirSegundos] = useState(crearReloj);
  const leerEstado = useThree(({ get }) => get);
  const pintor = useThree(({ gl }) => gl);
  const lienzo = pintor.domElement;
  const [nitidez] = useState(() => crearNitidez(pintor, () => leerEstado().invalidate()));
  const tamanio = useThree(({ size }) => size);
  const prefiereMenosMovimiento = usePrefiereMenosMovimiento();

  useLayoutEffect(() => {
    vista.adaptarALaVentana(tamanio);
    leerEstado().invalidate();
  }, [vista, tamanio, leerEstado]);

  useLayoutEffect(() => {
    const leerRecuadro = () => leerEstado().size;
    return escucharGestos({ elemento: lienzo, leerRecuadro }, vista, () =>
      leerEstado().invalidate(),
    );
  }, [vista, lienzo, leerEstado]);

  useLayoutEffect(() => () => nitidez.cancelar(), [nitidez]);

  useImperativeHandle(mando, () => ({
    verTodo: () => {
      vista.verTodo();
      leerEstado().invalidate();
    },
  }));

  useFrame(({ camera, viewport, invalidate }) => {
    if (moverCamara(vista, camera, medirSegundos(), !prefiereMenosMovimiento)) {
      nitidez.alMoverse(viewport.dpr);
      invalidate();
    } else {
      nitidez.alPararse();
    }
  }, ANTES_QUE_LOS_ROTULOS);

  return null;
}

function moverCamara(
  vista: VistaDeLaOficina,
  camara: Camera,
  segundos: number,
  conInercia: boolean,
): boolean {
  if (!(camara instanceof OrthographicCamera)) return false;
  const sigueEnMarcha = vista.avanzar(segundos, conInercia);
  vista.colocar(camara);
  return sigueEnMarcha;
}
