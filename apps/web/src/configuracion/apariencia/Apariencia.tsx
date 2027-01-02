import { Check, type LucideIcon, Moon, SunMedium, SunMoon } from 'lucide-react';

import { Filas } from '../../compartido/filas/Filas';
import { Grupo } from '../../compartido/filas/Grupo';
import { TextoDeFila } from '../../compartido/filas/TextoDeFila';
import { elegirTema, type Tema, TEMAS, useTema } from '../../compartido/tema/tema';

const FICHAS: Record<Tema, { nombre: string; icono: LucideIcon }> = {
  claro: { nombre: 'Claro', icono: SunMedium },
  oscuro: { nombre: 'Oscuro', icono: Moon },
  dispositivo: { nombre: 'Como el dispositivo', icono: SunMoon },
};

export function Apariencia() {
  const elegido = useTema();

  return (
    <Grupo titulo="Apariencia" descripcion="Se guarda solo en este dispositivo.">
      <Filas>
        {TEMAS.map((tema) => {
          const { nombre, icono: Icono } = FICHAS[tema];
          return (
            <label
              key={tema}
              className="flex min-h-control cursor-pointer items-center gap-2 px-4 py-2 outline-principal hover:bg-principal-suave has-focus-visible:outline-3 has-focus-visible:-outline-offset-3"
            >
              <input
                type="radio"
                name="tema"
                className="peer sr-only"
                checked={tema === elegido}
                onChange={() => elegirTema(tema)}
              />
              <Icono aria-hidden className="size-5 shrink-0 text-principal" />
              <TextoDeFila nombre={nombre} />
              <Check
                aria-hidden
                className="invisible size-5 shrink-0 text-principal peer-checked:visible"
              />
            </label>
          );
        })}
      </Filas>
    </Grupo>
  );
}
