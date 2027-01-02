import { ChevronDown } from 'lucide-react';

interface PropiedadesAbrirLasPendientes {
  cuantas: number;
  estaAbierto: boolean;
  alPulsar: () => void;
}

export function AbrirLasPendientes({
  cuantas,
  estaAbierto,
  alPulsar,
}: PropiedadesAbrirLasPendientes) {
  const nombre = `Tienes ${cuantas} cosas pendientes de otros días`;

  return (
    <button
      type="button"
      aria-expanded={estaAbierto}
      aria-label={nombre}
      title={nombre}
      className="group relative flex shrink-0 cursor-pointer items-center gap-1 rounded-minimo after:absolute after:-inset-2 text-base leading-6 font-bold outline-principal focus-visible:outline-3"
      onClick={alPulsar}
    >
      +{cuantas - 1}
      <ChevronDown
        aria-hidden
        className="size-5 shrink-0 text-principal transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
      />
    </button>
  );
}
