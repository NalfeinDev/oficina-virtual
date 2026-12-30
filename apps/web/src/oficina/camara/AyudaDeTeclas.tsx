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
      <button
        type="button"
        popoverTarget={ID_DE_LA_AYUDA}
        className="min-h-11 cursor-pointer rounded-xl bg-white px-4 text-sm font-bold text-tinta shadow-md hover:bg-fondo focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        Teclas
      </button>
      <div
        id={ID_DE_LA_AYUDA}
        popover="auto"
        className="fixed top-auto right-auto bottom-18 left-4 rounded-xl bg-white p-4 text-sm text-tinta shadow-md"
      >
        <p className="mb-3">Con la oficina seleccionada (clic o tabulador):</p>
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
