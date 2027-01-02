interface PropiedadesSegmentos<Valor extends string> {
  etiqueta: string;
  opciones: readonly (readonly [Valor, string])[];
  elegida: Valor;
  alElegir: (valor: Valor) => void;
}

export function Segmentos<Valor extends string>({
  etiqueta,
  opciones,
  elegida,
  alElegir,
}: PropiedadesSegmentos<Valor>) {
  return (
    <fieldset
      aria-label={etiqueta}
      className="flex w-fit max-w-full rounded-medio border border-borde-campo/40 p-1"
    >
      {opciones.map(([valor, nombre]) => (
        <button
          key={valor}
          type="button"
          aria-pressed={valor === elegida}
          className="min-h-10 cursor-pointer rounded-pequenio px-2 text-base font-medium text-principal outline-principal transition-colors not-aria-pressed:hover:bg-principal-suave focus-visible:outline-3 focus-visible:outline-offset-2 aria-pressed:bg-principal aria-pressed:text-superficie motion-reduce:transition-none"
          onClick={() => alElegir(valor)}
        >
          {nombre}
        </button>
      ))}
    </fieldset>
  );
}
