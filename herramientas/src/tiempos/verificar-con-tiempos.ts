import { mkdtempSync, rmSync } from 'node:fs';
import { availableParallelism, freemem, tmpdir } from 'node:os';
import path from 'node:path';

import { decidirCuantasALaVez } from '../cuantas-a-la-vez.ts';
import { escribir } from '../escribir.ts';
import { ejecutarYContar, type Parte } from '../partes.ts';
import { avisarSiTardaDemasiado, redactarLasMasLentas } from './contar-tiempos.ts';
import { crearPartesMedidas } from './partes-medidas.ts';

type Tanda = (medidas: ReturnType<typeof crearPartesMedidas>, aLaVez: number) => Parte[];

export async function verificarConTiempos(elegirPartes: Tanda): Promise<void> {
  const carpeta = mkdtempSync(path.join(tmpdir(), 'oficina-tiempos-'));
  try {
    const aLaVez = decidirCuantasALaVez({
      nucleos: availableParallelism(),
      memoriaLibre: freemem(),
    });
    escribir(aLaVez === 1 ? 'De una en una.' : `Hasta ${aLaVez} a la vez.`);
    const medidas = crearPartesMedidas(carpeta);
    const totalEnMs = await ejecutarYContar(elegirPartes(medidas, aLaVez), aLaVez);
    escribir(`\n${redactarLasMasLentas(medidas.leerTiempos())}`);
    const aviso = avisarSiTardaDemasiado(totalEnMs);
    if (aviso) escribir(`\n${aviso}`);
  } finally {
    rmSync(carpeta, { recursive: true });
  }
}
