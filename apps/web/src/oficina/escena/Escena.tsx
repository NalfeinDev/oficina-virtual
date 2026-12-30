import { type Departamento, DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';

import type { ColoresDeLaEscena } from '../configuracion/colores';
import { ZonaComunPintada } from '../zonas-comunes/ZonaComunPintada';
import { ZONAS_COMUNES } from '../zonas-comunes/zonas-comunes';
import { Zona } from '../zonas/Zona';
import { Luces } from './Luces';
import { MarcoDeZona } from './MarcoDeZona';
import { Suelo } from './Suelo';

interface PropiedadesEscena {
  colores: ColoresDeLaEscena;
  elegido?: Departamento | undefined;
}

export function Escena({ colores, elegido }: PropiedadesEscena) {
  return (
    <>
      <Luces />
      <Suelo color={colores.madera} />
      {DEPARTAMENTOS.map((id) => (
        <Zona key={id} departamento={id} colores={colores} />
      ))}
      {elegido && <MarcoDeZona departamento={elegido} color={colores.zonas[elegido]} />}
      {ZONAS_COMUNES.map((zona) => (
        <ZonaComunPintada key={zona.id} zona={zona} colores={colores} />
      ))}
    </>
  );
}
