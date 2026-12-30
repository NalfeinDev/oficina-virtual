const LINEA_DE_LA_TRAZA = /^\s+at /;

export interface ErrorDescrito {
  tipo: string;
  codigo?: string;
  traza?: string[];
}

export function describirError(error: unknown): ErrorDescrito {
  if (!(error instanceof Error)) return { tipo: typeof error };
  return {
    tipo: error.name,
    ...('code' in error && typeof error.code === 'string' && { codigo: error.code }),
    traza: (error.stack ?? '')
      .split('\n')
      .filter((linea) => LINEA_DE_LA_TRAZA.test(linea))
      .map((linea) => linea.trim()),
  };
}
