interface FilaDeUsuaria {
  id: string;
  contrasenaHash: string | null;
  pimientaVersion: number | null;
  totpActivadoEn: Date | null;
}

export interface ContrasenaGuardada {
  contrasenaHash: string;
  pimientaVersion: number;
}

export interface CuentaActiva extends ContrasenaGuardada {
  usuariaId: string;
}

export function leerCuentaActiva(fila: FilaDeUsuaria | null): CuentaActiva | undefined {
  if (!fila?.totpActivadoEn || !fila.contrasenaHash || !fila.pimientaVersion) return undefined;
  const { id: usuariaId, contrasenaHash, pimientaVersion } = fila;
  return { usuariaId, contrasenaHash, pimientaVersion };
}
