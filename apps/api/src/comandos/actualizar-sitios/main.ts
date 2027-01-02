import { ARCHIVO_DE_SITIOS } from '../../infraestructura/sitios/base-de-sitios.js';
import { actualizarSitios } from './actualizar-sitios.js';

const { mensaje, haIdoBien } = await actualizarSitios(ARCHIVO_DE_SITIOS, new Date());
process.stdout.write(`${mensaje}\n`);
if (!haIdoBien) process.exitCode = 1;
