import { redactarMomentoPasado } from '../../compartido/fechas/redactar-fecha';
import { Button } from '../../compartido/interfaz/button';
import { usePagina } from '../../compartido/paginacion/usePagina';
import { Acceso } from './Acceso';
import { Bloque } from './Bloque';
import { DialogoDeConfirmar } from './DialogoDeConfirmar';
import { ListaPaginada } from './ListaPaginada';
import { avisarAlCerrarLasDemas, avisarAlCerrarSesion, type Sesion } from './redactar-avisos';
import { useCerrarSesiones, useSesionesAbiertas } from './seguridad.consultas';
import { useConfirmar } from './useConfirmar';

const TODAS_LAS_DEMAS = 'todas';

export function SesionesAbiertas() {
  const { pagina, irA } = usePagina('sesiones');
  const { data, error } = useSesionesAbiertas(pagina);
  const { titulo, asunto, preguntar, dialogo } = useConfirmar(
    useCerrarSesiones(),
    (elegida: Sesion | typeof TODAS_LAS_DEMAS) =>
      elegida === TODAS_LAS_DEMAS ? undefined : elegida.id,
  );
  const esUna = asunto !== undefined && asunto !== TODAS_LAS_DEMAS;
  const soloEstaEsta = data?.totalElementos === 1;

  return (
    <Bloque
      titulo="Sesiones abiertas"
      explicacion={
        soloEstaEsta
          ? 'Solo está abierta esta.'
          : 'Dónde está abierta tu oficina. Si alguna no te suena, ciérrala.'
      }
      refDelTitulo={titulo}
    >
      <ListaPaginada
        etiqueta="Sesiones abiertas"
        datos={data}
        error={error}
        alCambiarDePagina={irA}
        renderElemento={(sesion) => (
          <Acceso
            nombre={sesion.dispositivo}
            marca={sesion.esLaActual ? 'Esta' : undefined}
            detalles={contarCuando(sesion)}
          >
            {!sesion.esLaActual && (
              <Button
                variant="suave"
                aria-label={`Cerrar la sesión de ${sesion.dispositivo}`}
                className="-mr-5"
                onClick={() => preguntar(sesion)}
              >
                Cerrar
              </Button>
            )}
          </Acceso>
        )}
      />
      {data && data.totalElementos > 1 && (
        <Button
          variant="suave"
          className="-mx-5 self-start"
          onClick={() => preguntar(TODAS_LAS_DEMAS)}
        >
          Cerrar todas las demás
        </Button>
      )}
      <DialogoDeConfirmar
        {...dialogo}
        titulo={
          esUna
            ? `¿Cerrar la sesión de ${asunto.dispositivo}?`
            : '¿Cerrar todas las demás sesiones?'
        }
        avisos={esUna ? avisarAlCerrarSesion(asunto) : avisarAlCerrarLasDemas()}
        boton={esUna ? 'Cerrar la sesión' : 'Cerrar todas las demás'}
      />
    </Bloque>
  );
}

function contarCuando({ creadaEn, ultimoUsoEn, esLaActual }: Sesion): string {
  const ahora = new Date();
  const entrada = `Entró ${redactarMomentoPasado(creadaEn, ahora)}`;
  return esLaActual ? entrada : `${entrada} · Se usó ${redactarMomentoPasado(ultimoUsoEn, ahora)}`;
}
