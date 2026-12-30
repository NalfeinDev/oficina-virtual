import type { ColoresDeLaEscena } from '../configuracion/colores';
import { Cubo } from '../escena/Cubo';
import { calcularCajaDePieza } from '../zonas/cajas';
import type { Pieza } from '../zonas/composiciones';
import { CATALOGO } from './catalogo';

interface PropiedadesMueble extends Pieza {
  colorDeZona: string;
  colores: ColoresDeLaEscena['muebles'];
}

export function Mueble({ colorDeZona, colores, ...pieza }: PropiedadesMueble) {
  const { tono } = CATALOGO[pieza.tipo];

  return (
    <Cubo
      nombre={pieza.tipo}
      caja={calcularCajaDePieza(pieza)}
      color={tono === 'zona' ? colorDeZona : colores[tono]}
      esCristal={tono === 'cristal'}
    />
  );
}
