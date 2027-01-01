import { SobreLaOficina } from './SobreLaOficina';
import { Tarjeta } from './Tarjeta';

const PUNTO = 'size-3 animate-pulse rounded-full bg-principal motion-reduce:animate-none';

export function Esperando({ children }: { children: string }) {
  return (
    <SobreLaOficina>
      <Tarjeta asomado={<span />}>
        <div className="relative flex min-h-107 items-center justify-center gap-3 justo:min-h-105.5">
          <span className={PUNTO} />
          <span className={PUNTO} />
          <span className={PUNTO} />
          <output className="absolute inset-x-0 top-1/2 mt-8 text-center">{children}</output>
        </div>
      </Tarjeta>
    </SobreLaOficina>
  );
}
