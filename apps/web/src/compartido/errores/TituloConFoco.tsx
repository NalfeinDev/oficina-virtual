import { type ReactNode, useEffect, useRef } from 'react';

export function TituloConFoco({ children }: { children: ReactNode }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => titulo.current?.focus(), []);

  return (
    <h1 ref={titulo} tabIndex={-1} className="outline-none">
      {children}
    </h1>
  );
}
