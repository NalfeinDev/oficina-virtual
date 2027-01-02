import { TextoSegunAncho } from '../../../compartido/composicion/TextoSegunAncho';
import { Navigate, useLocation, useNavigate } from 'react-router';

import { elegirFalloDePantalla } from '../../../compartido/api/contar-fallos';
import { tieneCodigo } from '../../../compartido/api/error-de-api';
import { PaginaDeError } from '../../../compartido/errores/PaginaDeError';
import { AnadirElCodigo } from '../../../compartido/segundo-factor/AnadirElCodigo';
import { useFormularioDelPrimerCodigo } from '../../../compartido/segundo-factor/useFormularioDelPrimerCodigo';
import { usePantallasDelMovil } from '../../../compartido/segundo-factor/usePantallasDelMovil';
import { redactarFallo } from '../../redactar-fallo';
import { AntesDelCambio } from '../AntesDelCambio';
import { CAMBIOS, CODIGOS_YA_ENSENADOS } from '../direcciones';
import { GuardarLosCodigosNuevos } from '../GuardarLosCodigosNuevos';
import { useConfirmarMovil, useEmpezarCambioDeMovil } from '../seguridad.consultas';
import { useVolverAConfiguracion } from '../useVolverAConfiguracion';

export function PaginaCambiarDeMovil() {
  const { state } = useLocation();
  const irA = useNavigate();
  const { cancelar, contarQueEstaHecho } = useVolverAConfiguracion();
  const empezar = useEmpezarCambioDeMovil();
  const confirmar = useConfirmarMovil();
  const pantallas = usePantallasDelMovil(
    () => void irA(CAMBIOS.movil, { replace: true, state: CODIGOS_YA_ENSENADOS }),
  );
  const formulario = useFormularioDelPrimerCodigo(confirmar, pantallas.terminar);

  if (confirmar.data) {
    return (
      <GuardarLosCodigosNuevos
        codigos={confirmar.data.resultado.codigos}
        alAcabar={() => contarQueEstaHecho('movil')}
      />
    );
  }
  if (state === CODIGOS_YA_ENSENADOS) {
    return <Navigate replace to={CAMBIOS.codigos} state={CODIGOS_YA_ENSENADOS} />;
  }

  const conFallo = empezar.error ? empezar : confirmar;
  const fallo = elegirFalloDePantalla(conFallo.error);
  if (fallo) return <PaginaDeError {...fallo} alPulsar={conFallo.reset} />;

  const haCaducado = tieneCodigo(confirmar.error, 'CAMBIO_CADUCADO');
  if (empezar.data && !haCaducado) {
    return (
      <AnadirElCodigo
        enfocaElTitulo
        titulo={
          <TextoSegunAncho
            enMovil="Añade el móvil nuevo"
            enOrdenador="Añade el código al móvil nuevo"
          />
        }
        frase="Hasta que lo compruebes aquí, sigue valiendo el de ahora."
        textoDeVolver="Cancelar"
        secretoNuevo={empezar.data.resultado}
        formulario={formulario}
        pantallas={pantallas}
        alVolver={cancelar}
      />
    );
  }

  function empezarDeNuevo() {
    confirmar.reset();
    formulario.vaciar();
    pantallas.volver();
    empezar.mutate();
  }

  return (
    <AntesDelCambio
      titulo="Cambia de móvil"
      frase="O de aplicación de códigos. Ten a mano el nuevo."
      aviso={redactarFallo(conFallo.error)}
      boton="Empezar"
      estaCargando={empezar.isPending}
      alSeguir={empezarDeNuevo}
    >
      <p>Hasta que termines, sigue valiendo el móvil de ahora. Tienes 10 minutos.</p>
      <p>
        Al terminar te daré diez códigos de recuperación nuevos, y{' '}
        <strong>los de antes dejarán de valer</strong>. También se cerrarán las demás sesiones.
      </p>
    </AntesDelCambio>
  );
}
