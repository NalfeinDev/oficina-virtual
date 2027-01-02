export const CARRILES = Number(process.env['CARRILES'] ?? 1);
export const CARRIL = Number(process.env['TEST_PARALLEL_INDEX'] ?? 0);

const VARIABLES_DE_CADA_CARRIL = ['BD_PUERTO', 'CONTENEDOR_DE_LA_BASE'] as const;
type Variable = (typeof VARIABLES_DE_CADA_CARRIL)[number];

export function guardarEnElCarril(carril: number, valores: Record<Variable, string>): void {
  for (const variable of VARIABLES_DE_CADA_CARRIL) {
    process.env[`${variable}_${carril}`] = valores[variable];
  }
}

export function leerDelCarril(variable: Variable): string {
  const valor = process.env[`${variable}_${CARRIL}`];
  if (!valor) throw new Error(`El carril ${CARRIL} no tiene ${variable}.`);
  return valor;
}
