import { sumarDias } from '../../../compartido/fechas/dias';
import { MesPequenio } from '../mes/MesPequenio';
import { Opciones } from './Opciones';

interface PropiedadesElegirDia {
  elegido: string | undefined;
  hoy: string;
  alElegir: (dia: string | undefined) => void;
}

export function ElegirDia({ elegido, hoy, alElegir }: PropiedadesElegirDia) {
  const accesos = [
    ['Hoy', hoy],
    ['Mañana', sumarDias(hoy, 1)],
    ['Algún día', undefined],
  ] as const;

  return (
    <div className="flex flex-col gap-2">
      <Opciones etiqueta="Día">
        {accesos.map(([nombre, dia]) => (
          <button
            key={nombre}
            type="button"
            aria-pressed={elegido === dia}
            className="relative min-h-8 cursor-pointer rounded-minimo bg-principal/15 px-2 text-base font-medium text-tinta outline-principal transition-colors after:absolute after:-inset-x-1 after:-inset-y-2 hover:bg-principal/25 focus-visible:outline-3 focus-visible:outline-offset-2 aria-pressed:bg-principal aria-pressed:text-superficie motion-reduce:transition-none"
            onClick={() => alElegir(dia)}
          >
            {nombre}
          </button>
        ))}
      </Opciones>
      <MesPequenio elegido={elegido} hoy={hoy} alElegir={alElegir} />
    </div>
  );
}
