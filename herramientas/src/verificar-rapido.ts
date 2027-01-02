import { contarEleccion, soloLoCambiado } from './cambios/partes-de-lo-cambiado.ts';
import { elegirLoCambiado } from './cambios/pruebas-de-lo-cambiado.ts';
import { escribir } from './escribir.ts';
import {
  extremoAExtremo,
  integracion,
  prepararYCompilar,
  unitarias,
} from './partes-de-verificar.ts';
import { verificarConTiempos } from './tiempos/verificar-con-tiempos.ts';

const elegidas = await elegirLoCambiado();
escribir(contarEleccion('Integración y seguridad', elegidas.integracion));
escribir(contarEleccion('Extremo a extremo', elegidas.recorridos));

await verificarConTiempos((medidas, aLaVez) => [
  ...prepararYCompilar(),
  ...soloLoCambiado(elegidas.recorridos, (archivos) => extremoAExtremo(medidas, aLaVez, archivos)),
  ...soloLoCambiado(elegidas.integracion, (archivos) => integracion(medidas, archivos)),
  ...unitarias(medidas),
]);
