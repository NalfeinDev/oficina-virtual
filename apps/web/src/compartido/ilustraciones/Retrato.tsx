import { cn } from 'cn';

import { Ilustracion } from './Ilustracion';
import { nombrar, pedirFondoDelRetrato, type Quien } from './quien';

const VERSIONES = { 96: '96w', 128: '128w', 192: '192w' };

const TAMANIOS = {
  minimo: { clase: 'size-8', medida: '2rem' },
  pequenio: { clase: 'size-10', medida: '2.5rem' },
  destacado: { clase: 'size-12', medida: '3rem' },
  mediano: { clase: 'size-16', medida: '4rem' },
  cabecera: { clase: 'size-10 md:size-16', medida: '(min-width: 768px) 4rem, 2.5rem' },
  grande: { clase: 'size-24', medida: '6rem' },
} as const;

interface PropiedadesRetrato {
  de: Quien;
  tamanio: keyof typeof TAMANIOS;
}

export function Retrato({ de, tamanio }: PropiedadesRetrato) {
  const { clase, medida } = TAMANIOS[tamanio];

  return (
    <span
      className={cn(
        'block shrink-0 overflow-hidden rounded-full has-data-sin-ilustracion:hidden',
        clase,
      )}
      style={{ backgroundColor: pedirFondoDelRetrato(de) }}
    >
      <Ilustracion
        ruta={`retratos/${nombrar(de).toLowerCase()}`}
        alt=""
        versiones={VERSIONES}
        sizes={medida}
        className="size-full"
      />
    </span>
  );
}
