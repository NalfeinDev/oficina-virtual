import { INICIALES, NOMBRES } from './redactar-repeticion';

interface PropiedadesDiasDeLaSemana {
  elegidos: number[];
  alElegir: (dias: number[]) => void;
}

export function DiasDeLaSemana({ elegidos, alElegir }: PropiedadesDiasDeLaSemana) {
  const alternar = (dia: number) => {
    const quedan = elegidos.includes(dia)
      ? elegidos.filter((otro) => otro !== dia)
      : [...elegidos, dia].toSorted((uno, otro) => uno - otro);
    if (quedan.length > 0) alElegir(quedan);
  };

  return (
    <fieldset aria-label="Qué días" className="flex gap-2">
      {INICIALES.map((inicial, dia) => (
        <button
          key={inicial}
          type="button"
          aria-pressed={elegidos.includes(dia)}
          aria-label={NOMBRES[dia]}
          className="relative grid size-8 cursor-pointer place-items-center rounded-full border border-borde-campo/40 text-sm font-medium text-principal outline-principal transition-colors after:absolute after:-inset-x-1 after:-inset-y-2 not-aria-pressed:hover:bg-principal-suave focus-visible:outline-3 focus-visible:outline-offset-2 aria-pressed:border-principal aria-pressed:bg-principal aria-pressed:text-superficie motion-reduce:transition-none"
          onClick={() => alternar(dia)}
        >
          {inicial}
        </button>
      ))}
    </fieldset>
  );
}
