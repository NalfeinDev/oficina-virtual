import { type ReactNode, Suspense, useEffect, useEffectEvent, useRef, useState } from 'react';

export const MS_SIN_ENSENARLO = 200;
export const MS_COMO_MINIMO = 300;

interface PropiedadesConEsqueleto {
  esqueleto: ReactNode;
  children: ReactNode;
}

export function ConEsqueleto({ esqueleto, children }: PropiedadesConEsqueleto) {
  const [seVe, setSeVe] = useState(false);
  const desde = useRef(0);

  return (
    <>
      <Suspense
        fallback={
          <Espera
            alTardar={() => {
              desde.current = performance.now();
              setSeVe(true);
            }}
            alLlegar={() => {
              const falta = desde.current + MS_COMO_MINIMO - performance.now();
              setTimeout(() => setSeVe(false), Math.max(falta, 0));
            }}
          />
        }
      >
        <div className={seVe ? 'hidden' : 'contents'}>{children}</div>
      </Suspense>
      {seVe && (
        <>
          <output className="sr-only">Cargando…</output>
          <div aria-hidden className="contents">
            {esqueleto}
          </div>
        </>
      )}
    </>
  );
}

interface PropiedadesEspera {
  alTardar: () => void;
  alLlegar: () => void;
}

function Espera({ alTardar, alLlegar }: PropiedadesEspera) {
  const avisarDeQueTarda = useEffectEvent(alTardar);
  const avisarDeQueHaLlegado = useEffectEvent(alLlegar);

  useEffect(() => {
    const espera = setTimeout(() => avisarDeQueTarda(), MS_SIN_ENSENARLO);
    return () => {
      clearTimeout(espera);
      avisarDeQueHaLlegado();
    };
  }, []);

  return null;
}
