import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { pedirColor } from './colores';
import { ICONOS_DE_DEPARTAMENTOS } from './iconos';

export function IconoDeDepartamento({ departamento }: { departamento: Departamento }) {
  const Icono = ICONOS_DE_DEPARTAMENTOS[departamento];

  return (
    <span
      className="grid size-7 shrink-0 place-items-center rounded-lg"
      style={{ backgroundColor: pedirColor(departamento) }}
    >
      <Icono aria-hidden className="size-4" />
    </span>
  );
}
