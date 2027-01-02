import { SobreLaOficina } from '../../compartido/composicion/SobreLaOficina';
import { CamposDeEntrar } from '../entrar/CamposDeEntrar';
import { HeOlvidadoLaContrasena } from '../entrar/HeOlvidadoLaContrasena';
import { useFormularioDeContrasena } from '../entrar/useFormularioDeContrasena';
import { usePasoDeEntrar } from '../entrar/usePasoDeEntrar';
import { MarcoDeSesionCaducada } from './MarcoDeSesionCaducada';
import { VolverConElCodigo } from './VolverConElCodigo';

const SE_HA_CERRADO =
  'Esta sesión se ha cerrado desde otro sitio, al cambiar la contraseña o por varios fallos al confirmar quién eres. Entra otra vez y seguimos.';

export function PaginaSesionCaducada() {
  const { paso, motivo, irAlCodigo, irALaOficina, ...destinos } = usePasoDeEntrar();
  const formulario = useFormularioDeContrasena({ irAlCodigo, irALaOficina });
  const faltaElCodigo = paso === 'codigo';

  return (
    <SobreLaOficina>
      <MarcoDeSesionCaducada titulo={<h1>{SE_HA_CERRADO}</h1>} escondeElTitulo={faltaElCodigo}>
        {faltaElCodigo ? (
          <VolverConElCodigo
            alEntrar={irALaOficina}
            alGastarUnCodigo={destinos.contarQueHaUsadoUnCodigo}
            alCaducar={destinos.avisarDeQueHaCaducado}
            alVolver={destinos.volverALaContrasena}
          />
        ) : (
          <>
            <CamposDeEntrar formulario={formulario} motivo={motivo} />
            <HeOlvidadoLaContrasena />
          </>
        )}
      </MarcoDeSesionCaducada>
    </SobreLaOficina>
  );
}
