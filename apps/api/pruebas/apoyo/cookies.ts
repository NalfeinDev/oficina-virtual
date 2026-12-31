import type { Response } from 'supertest';

export function leerCookiesNuevas({ headers }: Response): Record<string, string> {
  const cabeceras: string[] = [headers['set-cookie'] ?? []].flat();
  return Object.fromEntries(
    cabeceras.map((cabecera) => {
      const [par = ''] = cabecera.split(';');
      const corte = par.indexOf('=');
      return [par.slice(0, corte), par.slice(corte + 1)];
    }),
  );
}
