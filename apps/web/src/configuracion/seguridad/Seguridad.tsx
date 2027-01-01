import { Retrato } from '../../compartido/ilustraciones/Retrato';
import { Contrasena } from './contrasena/Contrasena';
import { DispositivosDeConfianza } from './DispositivosDeConfianza';
import { SesionesAbiertas } from './SesionesAbiertas';

export function Seguridad() {
  return (
    <section aria-labelledby="seguridad" className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Retrato de="hogar" tamanio="mediano" />
        <div>
          <h2 id="seguridad" className="text-2xl font-extrabold">
            Seguridad
          </h2>
          <p className="text-base leading-6 text-tinta-suave">
            Vera guarda las llaves. Aquí ves quién tiene una.
          </p>
        </div>
      </div>
      <Contrasena />
      <SesionesAbiertas />
      <DispositivosDeConfianza />
    </section>
  );
}
