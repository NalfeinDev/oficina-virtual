import type { ReactNode } from 'react';

export function Filas({ children }: { children: ReactNode }) {
  return (
    <div className="divide-y divide-tinta/15 overflow-hidden rounded-base bg-superficie dark:bg-campo">
      {children}
    </div>
  );
}
