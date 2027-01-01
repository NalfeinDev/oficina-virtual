import { type PropiedadesTextoDeFila, TextoDeFila } from './TextoDeFila';

export function FilaDeDato(texto: PropiedadesTextoDeFila) {
  return (
    <div className="flex min-h-control items-center px-4">
      <TextoDeFila {...texto} />
    </div>
  );
}
