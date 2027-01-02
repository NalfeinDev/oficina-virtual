import { ChevronDown } from 'lucide-react';

interface PropiedadesAbrirLasPendientes {
  cuantas: number;
  esCorto: boolean;
  estaAbierto: boolean;
  alPulsar: () => void;
}

export function AbrirLasPendientes({
  cuantas,
  esCorto,
  estaAbierto,
  alPulsar,
}: PropiedadesAbrirLasPendientes) {
  const nombre = `Tienes ${cuantas} cosas pendientes de otros días`;

  return (
    <button
      type="button"
      aria-expanded={estaAbierto}
      aria-label={nombre}
      title={esCorto ? nombre : undefined}
      className="group -m-2 flex min-h-11 shrink-0 cursor-pointer items-center justify-between gap-1 rounded-pequenio p-2 text-left text-base leading-6 font-bold outline-principal focus-visible:outline-3"
      onClick={alPulsar}
    >
      {esCorto ? `+${cuantas - 1}` : nombre}
      <ChevronDown
        aria-hidden
        className="size-5 shrink-0 text-principal transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
      />
    </button>
  );
}
