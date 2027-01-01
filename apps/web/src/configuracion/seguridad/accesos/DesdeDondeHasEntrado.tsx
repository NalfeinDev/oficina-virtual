import { useLocation } from 'react-router';

import { AccionDeFila } from '../../../compartido/filas/AccionDeFila';
import { FilaConEnlace } from '../../../compartido/filas/FilaConEnlace';
import { FilaDeAccion } from '../../../compartido/filas/FilaDeAccion';
import { Grupo } from '../../../compartido/filas/Grupo';
import { usePagina } from '../../../compartido/paginacion/usePagina';
import { ACCESOS } from '../direcciones';
import { ListaPaginada } from '../ListaPaginada';
import { useConfirmar } from '../useConfirmar';
import { type Acceso, redactarUltimoUso } from './accesos';
import { useAccesos, useCumplir } from './accesos.consultas';
import { DialogoDeLaPregunta } from './DialogoDeLaPregunta';
import type { Pregunta } from './preguntas';

const TITULO = 'Desde dónde has entrado';

export function DesdeDondeHasEntrado() {
  const { search } = useLocation();
  const { pagina, irA } = usePagina('accesos');
  const { data, error } = useAccesos(pagina);
  const { titulo, asunto, preguntar, dialogo } = useConfirmar(useCumplir());

  return (
    <Grupo
      titulo={TITULO}
      descripcion="Si algún dispositivo no te suena, ciérralo."
      refDelTitulo={titulo}
    >
      <ListaPaginada
        etiqueta={TITULO}
        datos={data}
        error={error}
        alCambiarDePagina={irA}
        renderElemento={(acceso) => (
          <FilaConEnlace
            a={{ pathname: `${ACCESOS}/${acceso.id}`, search }}
            nombre={acceso.dispositivo}
            esDeUnDispositivo
            detalle={<Detalle acceso={acceso} />}
          >
            {!acceso.esElActual && <AccionDelAcceso acceso={acceso} alPulsar={preguntar} />}
          </FilaConEnlace>
        )}
        filaFinal={
          data &&
          data.totalElementos > 1 && (
            <FilaDeAccion alPulsar={() => preguntar({ que: 'cerrarLosDemas' })}>
              Cerrar todos los demás
            </FilaDeAccion>
          )
        }
      />
      <DialogoDeLaPregunta {...dialogo} pregunta={asunto} />
    </Grupo>
  );
}

function Detalle({ acceso }: { acceso: Acceso }) {
  if (acceso.esElActual) return <span className="text-principal">Este dispositivo</span>;
  return redactarUltimoUso(acceso);
}

interface PropiedadesAccionDelAcceso {
  acceso: Acceso;
  alPulsar: (pregunta: Pregunta) => void;
}

function AccionDelAcceso({ acceso, alPulsar }: PropiedadesAccionDelAcceso) {
  return acceso.sesion ? (
    <AccionDeFila
      etiqueta={`Cerrar la sesión de ${acceso.dispositivo}`}
      alPulsar={() => alPulsar({ que: 'cerrar', acceso })}
    >
      Cerrar
    </AccionDeFila>
  ) : (
    <AccionDeFila
      etiqueta={`Olvidar ${acceso.dispositivo}`}
      alPulsar={() => alPulsar({ que: 'olvidar', acceso })}
    >
      Olvidar
    </AccionDeFila>
  );
}
