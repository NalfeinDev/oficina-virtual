import type { ReactNode } from 'react';

export function Desplegado({ children }: { children: ReactNode }) {
  return (
    <div className="grid animate-desplegar grid-rows-[1fr] motion-reduce:animate-none">
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
