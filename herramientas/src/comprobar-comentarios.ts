import { comprobarComentarios } from './comentarios/comentarios-prohibidos.ts';

const { codigo, salida } = await comprobarComentarios();
process.stdout.write(`${salida}\n`);
if (codigo !== 0) process.exitCode = 1;
