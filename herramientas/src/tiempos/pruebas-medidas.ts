export interface PruebaMedida {
  nombre: string;
  donde: string;
  duracionEnMs: number;
}

interface InformeDeVitest {
  testResults: {
    name: string;
    assertionResults: { fullName: string; duration?: number | null }[];
  }[];
}

interface GrupoDePlaywright {
  specs?: {
    title: string;
    file: string;
    tests: { projectName: string; results: { duration: number }[] }[];
  }[];
  suites?: GrupoDePlaywright[];
}

export type Formato = 'vitest' | 'playwright';

const LECTORES: Record<Formato, (texto: string, raiz: string) => PruebaMedida[]> = {
  vitest: leerDeVitest,
  playwright: leerDePlaywright,
};

export function leerPruebasMedidas(formato: Formato, texto: string, raiz: string): PruebaMedida[] {
  return LECTORES[formato](texto, raiz);
}

function leerDeVitest(texto: string, raiz: string): PruebaMedida[] {
  const { testResults }: InformeDeVitest = JSON.parse(texto);
  return testResults.flatMap(({ name, assertionResults }) =>
    assertionResults.map(({ fullName, duration }) => ({
      nombre: fullName,
      donde: name.replace(raiz, ''),
      duracionEnMs: duration ?? 0,
    })),
  );
}

function leerDePlaywright(texto: string): PruebaMedida[] {
  const informe: GrupoDePlaywright = JSON.parse(texto);
  return leerGrupo(informe);
}

function leerGrupo({ specs = [], suites = [] }: GrupoDePlaywright): PruebaMedida[] {
  const propias = specs.flatMap(({ title, file, tests }) =>
    tests.map(({ projectName, results }) => ({
      nombre: title,
      donde: `${file}, ${projectName}`,
      duracionEnMs: results.reduce((total, { duration }) => total + duration, 0),
    })),
  );
  return [...propias, ...suites.flatMap(leerGrupo)];
}
