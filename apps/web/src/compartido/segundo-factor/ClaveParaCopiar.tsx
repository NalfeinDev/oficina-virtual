import { BotonDeCopiar } from '../copiar/BotonDeCopiar';
import { separarEnGrupos } from './clave-del-codigo';

export function ClaveParaCopiar({ secreto }: { secreto: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <code className="block text-lg text-balance break-words select-all">
        {separarEnGrupos(secreto)}
      </code>
      <BotonDeCopiar texto={secreto} etiqueta="Copiar la clave" />
    </div>
  );
}
