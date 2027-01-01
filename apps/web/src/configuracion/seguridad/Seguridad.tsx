import { DispositivosDeConfianza } from './DispositivosDeConfianza';
import { SesionesAbiertas } from './SesionesAbiertas';
import { TuLlave } from './TuLlave';

export function Seguridad() {
  return (
    <>
      <TuLlave />
      <SesionesAbiertas />
      <DispositivosDeConfianza />
    </>
  );
}
