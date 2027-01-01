import { LogOut } from 'lucide-react';

import { redactarMomentoPasado } from '../../compartido/fechas/redactar-fecha';
import { Button } from '../../compartido/interfaz/button';
import { usePagina } from '../../compartido/paginacion/usePagina';
import { Acceso } from './Acceso';
import { DialogoDeConfirmar } from './DialogoDeConfirmar';
import { Fila } from './Fila';
import { Grupo } from './Grupo';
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
    <Grupo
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
            sitio={sesion.sitio}
          >
            {!sesion.esLaActual && (
              <Button
                variant="suave"
                aria-label={`Cerrar la sesión de ${sesion.dispositivo}`}
                className="-mr-4"
                onClick={() => preguntar(sesion)}
              >
                Cerrar
              </Button>
            )}
          </Acceso>
        )}
        filaFinal={
          data &&
          data.totalElementos > 1 && (
            <Fila
              icono={LogOut}
              titulo="Cerrar todas las demás"
              alPulsar={() => preguntar(TODAS_LAS_DEMAS)}
            />
          )
        }
      />
      {data?.elementos.some(({ sitio }) => sitio !== null) && <NotaDelSitio />}
      <DialogoDeConfirmar
        {...dialogo}
        titulo={
          esUna
            ? `¿Cerrar la sesión de ${asunto.dispositivo}?`
            : '¿Cerrar todas las demás sesiones?'
        }
        tituloEnMovil={esUna ? '¿Cerrar la sesión?' : '¿Cerrar las demás?'}
        deQue={esUna ? asunto.dispositivo : undefined}
        avisos={esUna ? avisarAlCerrarSesion(asunto) : avisarAlCerrarLasDemas()}
        boton={esUna ? 'Cerrar la sesión' : 'Cerrar todas las demás'}
      />
    </Grupo>
  );
}

function NotaDelSitio() {
  return (
    <p className="px-4 text-sm leading-5 text-tinta-suave">
      El sitio se calcula por la conexión y puede fallar, sobre todo con los datos del móvil. Datos
      de{' '}
      <a
        href="https://db-ip.com"
        target="_blank"
        rel="noreferrer"
        className="font-bold text-principal underline"
      >
        DB-IP.com
      </a>
    </p>
  );
}

function contarCuando({ creadaEn, ultimoUsoEn, esLaActual }: Sesion): string {
  const ahora = new Date();
  const entrada = `Entró ${redactarMomentoPasado(creadaEn, ahora)}`;
  return esLaActual ? entrada : `${entrada} · Se usó ${redactarMomentoPasado(ultimoUsoEn, ahora)}`;
}
