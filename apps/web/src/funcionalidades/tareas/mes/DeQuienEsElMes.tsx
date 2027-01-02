import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { Link } from 'react-router';

import { pedirColorSuave } from '../../../compartido/departamentos/colores';
import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { Retrato } from '../../../compartido/ilustraciones/Retrato';
import { escribirDireccionDelMes } from './direccion-del-mes';

interface PropiedadesDeQuienEsElMes {
  departamento: Departamento;
  dia: string;
}

export function DeQuienEsElMes({ departamento, dia }: PropiedadesDeQuienEsElMes) {
  const { avatar, nombre } = FICHAS_DE_DEPARTAMENTOS[departamento];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <p
        className="sobre-color flex items-center gap-2 rounded-full p-1 pr-4 text-base leading-6"
        style={{ backgroundColor: pedirColorSuave(departamento) }}
      >
        <Retrato de={departamento} tamanio="pequenio" />
        <span>
          <span className="font-bold">{avatar}</span> · {nombre}
        </span>
      </p>
      <Link
        to={escribirDireccionDelMes(dia, 'coordinacion')}
        className="inline-flex min-h-11 items-center rounded-pequenio px-2 text-base font-medium text-principal outline-principal hover:bg-principal-suave focus-visible:outline-3"
      >
        Ver todo
      </Link>
    </div>
  );
}
