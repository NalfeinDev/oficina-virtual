import { useLocation, useNavigate } from 'react-router';

import { elegirFalloDePantalla } from '../../../compartido/api/contar-fallos';
import { esFalloDeConexion } from '../../../compartido/api/error-de-api';
import { PaginaDeError } from '../../../compartido/errores/PaginaDeError';
import { GuardarLosCodigos } from '../../../compartido/segundo-factor/GuardarLosCodigos';
import { redactarFallo } from '../../redactar-fallo';
import { AntesDelCambio } from '../AntesDelCambio';
import { CAMBIOS, CODIGOS_YA_ENSENADOS } from '../direcciones';
import { useCrearCodigos } from '../seguridad.consultas';
import { useVolverAConfiguracion } from '../useVolverAConfiguracion';

const NO_SE_REPITEN =
  'Los códigos nuevos solo se enseñan una vez. Si no los guardaste, crea otros.';
const NO_HA_LLEGADO_LA_RESPUESTA =
  'Se ha cortado la conexión y puede que los de antes ya no valgan. Vuelve a crearlos y guarda los que salgan.';

export function PaginaCrearCodigos() {
  const { state } = useLocation();
  const irA = useNavigate();
  const { contarQueEstaHecho } = useVolverAConfiguracion();
  const { mutate, data, error, isPending, reset } = useCrearCodigos(
    () => void irA(CAMBIOS.codigos, { replace: true, state: CODIGOS_YA_ENSENADOS }),
  );

  if (data) {
    return (
      <GuardarLosCodigos
        enfocaElTitulo
        titulo="Guarda tus códigos nuevos"
        frase="Los de antes ya no valen."
        textoDeSeguir="Volver a Configuración"
        codigos={data.resultado.codigos}
        alAcabar={() => contarQueEstaHecho('codigos')}
      />
    );
  }

  const fallo = elegirFalloDePantalla(error);
  if (fallo) return <PaginaDeError {...fallo} alPulsar={reset} />;

  const avisoAlVolver = state === CODIGOS_YA_ENSENADOS ? NO_SE_REPITEN : undefined;

  return (
    <AntesDelCambio
      titulo="Crea códigos nuevos"
      frase="Diez, para entrar si un día no tienes el móvil."
      aviso={
        esFalloDeConexion(error)
          ? NO_HA_LLEGADO_LA_RESPUESTA
          : (redactarFallo(error) ?? avisoAlVolver)
      }
      boton="Crear los códigos"
      estaCargando={isPending}
      alSeguir={() => mutate()}
    >
      <p>
        En cuanto los cree, <strong>los de antes dejarán de valer</strong>, también los que tengas
        sin usar.
      </p>
    </AntesDelCambio>
  );
}
