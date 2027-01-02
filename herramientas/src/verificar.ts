import {
  extremoAExtremo,
  integracion,
  prepararYCompilar,
  unitarias,
} from './partes-de-verificar.ts';
import { verificarConTiempos } from './tiempos/verificar-con-tiempos.ts';

await verificarConTiempos((medidas, aLaVez) => [
  ...prepararYCompilar(),
  extremoAExtremo(medidas, aLaVez),
  integracion(medidas),
  ...unitarias(medidas),
]);
