const TOLERANCIA_EN_PIXELES = { mouse: 4, touch: 10 };
const BOTON_PRINCIPAL = 0;
const SOLO_EL_BOTON_PRINCIPAL = 1;

type Puntero = Pick<
  PointerEvent,
  'pointerId' | 'pointerType' | 'button' | 'buttons' | 'clientX' | 'clientY'
>;

export function crearDetectorDeClic() {
  const pulsados = new Set<number>();
  let inicio: { x: number; y: number } | undefined;

  return {
    pulsar({ pointerId, button, clientX, clientY }: Puntero) {
      pulsados.add(pointerId);
      const puedeSerClic = pulsados.size === 1 && button === BOTON_PRINCIPAL;
      inicio = puedeSerClic ? { x: clientX, y: clientY } : undefined;
    },
    mover({ pointerType, buttons, clientX, clientY }: Puntero) {
      if (!inicio) return;
      const tolerancia =
        pointerType === 'touch' ? TOLERANCIA_EN_PIXELES.touch : TOLERANCIA_EN_PIXELES.mouse;
      const distancia = Math.hypot(clientX - inicio.x, clientY - inicio.y);
      if (distancia > tolerancia || buttons !== SOLO_EL_BOTON_PRINCIPAL) inicio = undefined;
    },
    soltar({ pointerId }: Puntero) {
      pulsados.delete(pointerId);
    },
    cancelar({ pointerId }: Puntero) {
      pulsados.delete(pointerId);
      inicio = undefined;
    },
    haSidoClic: () => inicio !== undefined,
  };
}
