import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';

import type { ColoresDeLaEscena } from '../configuracion/colores';
import { ZonaComunPintada } from '../zonas-comunes/ZonaComunPintada';
import { ZONAS_COMUNES } from '../zonas-comunes/zonas-comunes';
import { Zona } from '../zonas/Zona';
import { Luces } from './Luces';
import { Suelo } from './Suelo';

export function Escena({ colores }: { colores: ColoresDeLaEscena }) {
  return (
    <>
      <Luces />
      <Suelo color={colores.madera} />
      {DEPARTAMENTOS.map((id) => (
        <Zona key={id} departamento={id} colores={colores} />
      ))}
      {ZONAS_COMUNES.map((zona) => (
        <ZonaComunPintada key={zona.id} zona={zona} colores={colores} />
      ))}
    </>
  );
}
