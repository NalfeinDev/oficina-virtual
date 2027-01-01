import { cn } from 'cn';
import type { ComponentProps } from 'react';

import { ESCENAS, ESCENAS_DE_RESERVA, type NombreDeEscena } from './escenas';
import { Ilustracion } from './Ilustracion';
import { SOMBRA_DE_SILUETA } from './sombra';

const POR_PANTALLA = { versiones: { 480: '1x', 850: '2x' } };
const LIGERAS_EN_EL_MOVIL = {
  versiones: { 480: '480w', 850: '850w' },
  sizes: '(width < 900px) 160px, 480px',
};

interface PropiedadesEscena extends Pick<ComponentProps<'img'>, 'fetchPriority'> {
  nombre: NombreDeEscena;
}

export function Escena({ nombre, fetchPriority }: PropiedadesEscena) {
  return (
    <Ilustracion
      ruta={`escenas/${nombre}`}
      alt={ESCENAS[nombre]}
      {...(ESCENAS_DE_RESERVA.includes(nombre) ? LIGERAS_EN_EL_MOVIL : POR_PANTALLA)}
      fetchPriority={fetchPriority}
      className={cn('size-full object-contain object-bottom', SOMBRA_DE_SILUETA)}
    />
  );
}
