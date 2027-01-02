import { Button } from '../../compartido/interfaz/button';

export const ID_DE_LA_AYUDA = 'teclas-de-la-oficina';

const TECLAS = [
  ['Flechas', 'Moverte, si estás cerca'],
  ['+ y −', 'Acercar y alejar'],
  ['Mayús + ← o →', 'Girar'],
  ['Inicio o Esc', 'Ver toda la oficina'],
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
        className="fixed top-auto right-auto bottom-18 left-margen rounded-base bg-superficie max-w-[calc(100vw-2rem)] p-6 text-base text-tinta shadow-superficie"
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
