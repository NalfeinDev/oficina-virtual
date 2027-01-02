import { AvisoDelFormulario } from '../compartido/formularios/AvisoDelFormulario';

export function AvisoEnLaFila({ mensaje }: { mensaje: string | undefined }) {
  return (
    <div className={mensaje && 'px-4 pb-4'}>
      <AvisoDelFormulario mensaje={mensaje} />
    </div>
  );
}
