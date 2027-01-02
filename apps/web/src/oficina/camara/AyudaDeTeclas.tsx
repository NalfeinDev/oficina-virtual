import { cn } from 'cn';

import { Button } from '../../compartido/interfaz/button';
import { FLOTA } from '../../compartido/interfaz/flota';

export const ID_DE_LA_AYUDA = 'teclas-de-la-oficina';

const TECLAS = [
  ['Flechas', 'Moverte, si estás cerca'],
  ['+ y −', 'Acercar y alejar'],
  ['Mayús + ← o →', 'Girar'],
  ['Inicio o Esc', 'Ver toda la oficina'],
  ['N', 'Apuntar algo, desde cualquier sitio'],
] as const;

export function AyudaDeTeclas() {
  return (
    <>
      <Button variant="flotante" className="tactil:hidden" popoverTarget={ID_DE_LA_AYUDA}>
        Teclas
      </Button>
      <div
        id={ID_DE_LA_AYUDA}
        popover="auto"
        className={cn(
          FLOTA,
          'fixed top-auto right-auto bottom-18 left-margen max-w-[calc(100vw-2rem)] p-6 max-[65rem]:bottom-40',
        )}
      >
        <p className="mb-2">Con la oficina seleccionada (clic o tabulador):</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
          {TECLAS.map(([teclas, accion]) => (
            <div key={teclas} className="contents">
              <dt className="font-bold">{teclas}</dt>
              <dd>{accion}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}
