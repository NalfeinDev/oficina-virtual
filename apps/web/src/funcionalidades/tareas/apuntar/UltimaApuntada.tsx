import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { redactarTramo } from '../../../compartido/fechas/horas';
import { redactarDiaCorto } from '../../../compartido/fechas/redactar-dia';
import { Button } from '../../../compartido/interfaz/button';
import type { Tarea } from '../tarea';

interface PropiedadesUltimaApuntada {
  ultima: Tarea | undefined;
  hoy: string;
  alDeshacer: (tarea: Tarea) => void;
}

export function UltimaApuntada({ ultima, hoy, alDeshacer }: PropiedadesUltimaApuntada) {
  return (
    <div className="flex items-center justify-between gap-2 empty:hidden">
      <output className="min-w-0 text-base leading-6">{ultima && contar(ultima, hoy)}</output>
      {ultima && (
        <Button variant="ligero" size="accion" className="-mr-4" onClick={() => alDeshacer(ultima)}>
          Deshacer
        </Button>
      )}
    </div>
  );
}

function contar({ departamento, dia, hora, duracion }: Tarea, hoy: string): string {
  const cuando = [
    dia ? redactarDiaCorto(dia, hoy) : 'Algún día',
    hora && redactarTramo(hora, duracion),
  ]
    .filter(Boolean)
    .join(', ');
  return `Apuntado con ${FICHAS_DE_DEPARTAMENTOS[departamento].avatar}. ${cuando}.`;
}
