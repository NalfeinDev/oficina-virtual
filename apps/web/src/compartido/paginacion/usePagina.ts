import { useSearchParams } from 'react-router';

const NUMERO_DE_PAGINA = /^[1-9][0-9]{0,5}$/;

export function usePagina(nombre: string) {
  const [parametros, cambiarParametros] = useSearchParams();
  const escrita = parametros.get(nombre) ?? '';

  const irA = (pagina: number) =>
    cambiarParametros(
      (actuales) => {
        actuales.set(nombre, String(pagina));
        return actuales;
      },
      { replace: true, preventScrollReset: true },
    );

  return { pagina: NUMERO_DE_PAGINA.test(escrita) ? Number(escrita) : 1, irA };
}
