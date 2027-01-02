import { useState } from 'react';

import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import type { Momento } from '../../../compartido/fechas/dias';
import { redactarTramo } from '../../../compartido/fechas/horas';
import { redactarDiaCorto } from '../../../compartido/fechas/redactar-dia';
import { Button } from '../../../compartido/interfaz/button';
import { AvisoDeChoque } from '../choques/AvisoDeChoque';
import { buscarChoque } from '../choques/choques';
import type { Tarea } from '../tarea';
import { useTareas } from '../tareas.consultas';

interface PropiedadesUltimaApuntada {
  ultima: Tarea | undefined;
  ahora: Momento;
  alDeshacer: (tarea: Tarea) => void;
  alCambiarLaHora: (tarea: Tarea, hora: string) => void;
}

export function UltimaApuntada({
  ultima,
  ahora,
  alDeshacer,
  alCambiarLaHora,
}: PropiedadesUltimaApuntada) {
  const tareas = useTareas();
  const [aceptada, setAceptada] = useState<string>();
  const choque =
    ultima && ultima.id !== aceptada ? buscarChoque(tareas, ultima.id, ahora) : undefined;

  return (
    <>
      <div className="flex items-center justify-between gap-2 empty:hidden">
        <output className="min-w-0 text-base leading-6">
          {ultima && contar(ultima, ahora.dia)}
        </output>
        {ultima && (
          <Button
            variant="ligero"
            size="accion"
            className="-mr-4"
            onClick={() => alDeshacer(ultima)}
          >
            Deshacer
          </Button>
        )}
      </div>
      {ultima && choque && (
        <AvisoDeChoque
          choque={choque}
          tarea={ultima}
          hoy={ahora.dia}
          alDejarla={() => setAceptada(ultima.id)}
          alCambiarLaHora={(hora) => alCambiarLaHora(ultima, hora)}
        />
      )}
    </>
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
