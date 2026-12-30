import { lazy, Suspense } from 'react';

const MedidorDeFotogramas =
  import.meta.env.MODE === 'production'
    ? undefined
    : lazy(async () => {
        const modulo = await import('./MedidorDeFotogramas');
        return { default: modulo.MedidorDeFotogramas };
      });

export function MedidorOpcional() {
  const loHanPedido = new URLSearchParams(location.search).has('fps');
  if (!MedidorDeFotogramas || !loHanPedido) return null;

  return (
    <Suspense>
      <MedidorDeFotogramas />
    </Suspense>
  );
}
