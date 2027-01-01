import { CabeceraDeAcceso } from '../composicion/CabeceraDeAcceso';
import { SobreLaOficina } from '../composicion/SobreLaOficina';
import { Tarjeta } from '../composicion/Tarjeta';
import { Button } from '../interfaz/button';
import { AnadirEnElMovil, type PropiedadesAnadirEnElMovil } from './AnadirEnElMovil';
import { ApartadoDelPaso } from './ApartadoDelPaso';
import { reconocerDispositivo } from './dispositivo';
import { EscanearElCodigo } from './EscanearElCodigo';
import { FormularioDelPrimerCodigo } from './FormularioDelPrimerCodigo';

type PropiedadesAnadirElCodigo = Omit<PropiedadesAnadirEnElMovil, 'movil'>;

export function AnadirElCodigo(propiedades: PropiedadesAnadirElCodigo) {
  const dispositivo = reconocerDispositivo(navigator);
  if (dispositivo !== 'ordenador') return <AnadirEnElMovil {...propiedades} movil={dispositivo} />;

  const { encabezado, secretoNuevo, formulario, textoDeVolver, alVolver, ...cabecera } =
    propiedades;

  return (
    <SobreLaOficina>
      <Tarjeta esAncha>
        {encabezado}
        <CabeceraDeAcceso
          titulo={cabecera.titulo}
          frase={cabecera.frase}
          enfocaElTitulo={cabecera.enfocaElTitulo}
        />
        <div className="grid gap-x-8 gap-y-2 lateral:grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)]">
          <EscanearElCodigo {...secretoNuevo} />
          <div
            aria-hidden
            className="hidden bg-tinta/15 lateral:col-start-2 lateral:row-span-2 lateral:row-start-1 lateral:block"
          />
          <ApartadoDelPaso
            titulo="2. Escribe el código"
            linea="Las 6 cifras que te salen."
            className="relative mt-4 lateral:top-10 lateral:col-start-3 lateral:row-start-1 lateral:mt-0 lateral:self-center"
          >
            <FormularioDelPrimerCodigo formulario={formulario} />
            <Button variant="suave" className="-mt-2" onClick={alVolver}>
              {textoDeVolver}
            </Button>
          </ApartadoDelPaso>
        </div>
      </Tarjeta>
    </SobreLaOficina>
  );
}
