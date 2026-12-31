import { cn } from 'cn';
import type { ComponentProps } from 'react';

import { ESCENAS, type NombreDeEscena } from './escenas';
import { Ilustracion } from './Ilustracion';
import { SOMBRA_DE_SILUETA } from './sombra';

const VERSIONES = { 480: '1x', 850: '2x' };

interface PropiedadesEscena extends Pick<ComponentProps<'img'>, 'fetchPriority'> {
  nombre: NombreDeEscena;
}

export function Escena({ nombre, fetchPriority }: PropiedadesEscena) {
  return (
    <Ilustracion
      ruta={`escenas/${nombre}`}
      alt={ESCENAS[nombre]}
      versiones={VERSIONES}
      fetchPriority={fetchPriority}
      className={cn('size-full object-contain object-bottom', SOMBRA_DE_SILUETA)}
    />
  );
}
