import { FilaDeAccion } from '../../../compartido/filas/FilaDeAccion';
import { FilaDeDato } from '../../../compartido/filas/FilaDeDato';
import { Filas } from '../../../compartido/filas/Filas';
import { FilaDeSalir } from '../../FilaDeSalir';
import { useConfirmar } from '../useConfirmar';
import { type Acceso, contarLosDatos } from './accesos';
import { useCumplir } from './accesos.consultas';
import { DialogoDeLaPregunta } from './DialogoDeLaPregunta';
import { NotaDelSitio } from './NotaDelSitio';
import type { Pregunta } from './preguntas';

const CERRAR = 'Cerrar sesión aquí';

export function DatosDelAcceso({ acceso }: { acceso: Acceso }) {
  const { titulo, asunto, preguntar, dialogo } = useConfirmar<Pregunta, HTMLDivElement>(
    useCumplir(),
  );

  return (
    <>
      <div ref={titulo} tabIndex={-1} className="flex flex-col gap-2 outline-none">
        <Filas>
          {contarLosDatos(acceso).map((dato) => (
            <FilaDeDato key={dato.nombre} {...dato} />
          ))}
        </Filas>
        {acceso.sesion?.sitio && <NotaDelSitio />}
      </div>
      <Filas>
        {acceso.esElActual && <FilaDeSalir>{CERRAR}</FilaDeSalir>}
        {acceso.sesion && !acceso.esElActual && (
          <FilaDeAccion alPulsar={() => preguntar({ que: 'cerrar', acceso })}>
            {CERRAR}
          </FilaDeAccion>
        )}
        {acceso.confianza && (
          <FilaDeAccion alPulsar={() => preguntar({ que: 'olvidar', acceso })}>
            Volver a pedir el código
          </FilaDeAccion>
        )}
      </Filas>
      <DialogoDeLaPregunta {...dialogo} pregunta={asunto} />
    </>
  );
}
