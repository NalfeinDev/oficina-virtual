import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { cn } from 'cn';
import { CalendarDays } from 'lucide-react';
import { Link } from 'react-router';

import { escribirDireccionDelMes } from './direccion-del-mes';

interface PropiedadesEnlaceAlMes {
  dia: string;
  desde: Departamento;
  className?: string;
}

export function EnlaceAlMes({ dia, desde, className }: PropiedadesEnlaceAlMes) {
  return (
    <Link
      to={escribirDireccionDelMes(dia, desde)}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-pequenio px-2 text-base font-medium text-principal outline-principal hover:bg-principal-suave focus-visible:outline-3',
        className,
      )}
    >
      <CalendarDays aria-hidden className="size-5" />
      Ver el mes
    </Link>
  );
}
