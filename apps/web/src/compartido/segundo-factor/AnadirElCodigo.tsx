import type { SecretoNuevo } from '@oficina/contratos/acceso/segundo-factor';
import type { ReactNode } from 'react';

import { redactarError } from '../api/contar-fallos';
import { SobreLaOficina } from '../composicion/SobreLaOficina';
import { Tarjeta } from '../composicion/Tarjeta';
import { CampoConAviso } from '../formularios/CampoConAviso';
import { Button } from '../interfaz/button';
import { CabeceraDeAcceso } from '../composicion/CabeceraDeAcceso';
import { CampoDelCodigo } from '../formularios/CampoDelCodigo';
import { AnadirAlMovil } from './AnadirAlMovil';
import { ApartadoDelPaso } from './ApartadoDelPaso';
import { reconocerDispositivo } from './dispositivo';
import type { useFormularioDelPrimerCodigo } from './useFormularioDelPrimerCodigo';

interface PropiedadesAnadirElCodigo {
  titulo: string;
  frase: string;
  encabezado?: ReactNode;
  enfocaElTitulo?: boolean | undefined;
  textoDeVolver: string;
  secretoNuevo: SecretoNuevo;
  formulario: ReturnType<typeof useFormularioDelPrimerCodigo>;
  alVolver: () => void;
}

export function AnadirElCodigo({
  titulo,
  frase,
  encabezado,
  enfocaElTitulo,
  textoDeVolver,
  secretoNuevo,
  formulario,
  alVolver,
}: PropiedadesAnadirElCodigo) {
  const dispositivo = reconocerDispositivo(navigator);

  return (
    <SobreLaOficina>
      <Tarjeta esAncha>
        {encabezado}
        <CabeceraDeAcceso titulo={titulo} frase={frase} enfocaElTitulo={enfocaElTitulo} />
        <div className="grid gap-x-9 gap-y-3 lateral:grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)]">
          <AnadirAlMovil secretoNuevo={secretoNuevo} dispositivo={dispositivo} />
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

function FormularioDelPrimerCodigo({ formulario }: Pick<PropiedadesAnadirElCodigo, 'formulario'>) {
  const { control, enviar, estaEnviando, haFallado, errorDelCodigo, errorGeneral } = formulario;

  return (
    <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
      <CampoConAviso aviso={errorGeneral ? redactarError(errorGeneral) : undefined}>
        <CampoDelCodigo
          control={control}
          name="codigo"
          etiquetaOculta
          error={errorDelCodigo}
          estaComprobando={estaEnviando}
          haFallado={haFallado}
          alCompletar={() => enviar()}
        />
      </CampoConAviso>
      <Button type="submit" estaCargando={estaEnviando}>
        {estaEnviando ? 'Comprobando…' : 'Comprobar el código'}
      </Button>
    </form>
  );
}
