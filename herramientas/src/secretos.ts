import { ejecutar, RAIZ_DEL_REPOSITORIO, type Resultado } from './ejecutar.ts';

const IMAGEN_DE_GITLEAKS =
  'ghcr.io/gitleaks/gitleaks:v8.30.1@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f';

const OPCIONES_DE_GITLEAKS = {
  'lo preparado para el commit': ['--pre-commit', '--staged'],
  'todo el historial': ['--log-opts=--all'],
} as const;

export type DondeBuscar = keyof typeof OPCIONES_DE_GITLEAKS;

export function buscarSecretos(donde: DondeBuscar): Promise<Resultado> {
  return ejecutar('docker', argumentosDeDocker(donde, RAIZ_DEL_REPOSITORIO));
}

export function argumentosDeDocker(donde: DondeBuscar, raiz: string): string[] {
  return [
    'run',
    '--rm',
    '--network=none',
    `--volume=${raiz}:${raiz}:ro`,
    `--workdir=${raiz}`,
    '--env=GIT_INDEX_FILE',
    IMAGEN_DE_GITLEAKS,
    'git',
    ...OPCIONES_DE_GITLEAKS[donde],
    '--verbose',
    '--redact',
    '--no-banner',
    '--no-color',
  ];
}
