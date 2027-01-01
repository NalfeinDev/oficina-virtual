import { redactarFinal } from '../../compartido/fechas/redactar-fecha';
import { Button } from '../../compartido/interfaz/button';
import { usePagina } from '../../compartido/paginacion/usePagina';
import { Acceso } from './Acceso';
import { DialogoDeConfirmar } from './DialogoDeConfirmar';
import { Grupo } from './Grupo';
import { ListaPaginada } from './ListaPaginada';
import { avisarAlOlvidar, type Dispositivo } from './redactar-avisos';
import { useDispositivosDeConfianza, useOlvidarDispositivo } from './seguridad.consultas';
import { useConfirmar } from './useConfirmar';

export function DispositivosDeConfianza() {
  const { pagina, irA } = usePagina('dispositivos');
  const { data, error } = useDispositivosDeConfianza(pagina);
  const { titulo, asunto, preguntar, dialogo } = useConfirmar(
    useOlvidarDispositivo(),
    ({ id }: Dispositivo) => id,
  );

  return (
    <Grupo
      titulo="Dispositivos de confianza"
      explicacion={
        data?.totalElementos === 0
          ? 'No hay ninguno. Al entrar, marca «No pedirme el código aquí durante 30 días».'
          : 'En estos entras con la contraseña, sin el código.'
      }
      refDelTitulo={titulo}
    >
      <ListaPaginada
        etiqueta="Dispositivos de confianza"
        datos={data}
        error={error}
        alCambiarDePagina={irA}
        renderElemento={(dispositivo) => (
          <Acceso
            nombre={dispositivo.nombre}
            marca={dispositivo.esEste ? 'Este' : undefined}
            detalles={`De confianza ${redactarFinal(dispositivo.caducaEn, new Date())}`}
          >
            <Button
              variant="suave"
              aria-label={`Olvidar ${dispositivo.nombre}`}
              className="-mr-4"
              onClick={() => preguntar(dispositivo)}
            >
              Olvidar
            </Button>
          </Acceso>
        )}
      />
      <DialogoDeConfirmar
        {...dialogo}
        titulo={`¿Olvidar ${asunto?.nombre}?`}
        tituloEnMovil="¿Olvidarlo?"
        deQue={asunto?.nombre}
        avisos={asunto ? avisarAlOlvidar(asunto) : []}
        boton="Olvidar el dispositivo"
      />
    </Grupo>
  );
}
