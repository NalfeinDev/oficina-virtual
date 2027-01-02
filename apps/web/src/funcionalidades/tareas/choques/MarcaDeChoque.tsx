import { Blend } from 'lucide-react';
import { use } from 'react';

import { ContextoDelPanel } from '../ContextoDelPanel';

export function MarcaDeChoque({ id }: { id: string }) {
  const { chocan } = use(ContextoDelPanel);

  return (
    chocan?.has(id) && (
      <span title="Choca con otra" className="mr-1 inline-block align-text-bottom">
        <Blend aria-hidden className="size-4" />
        <span className="sr-only">Choca con otra:</span>
      </span>
    )
  );
}
