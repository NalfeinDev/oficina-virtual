import { comprobarComentarios } from './comentarios/comentarios-prohibidos.ts';
import { contarResultado } from './contar-resultado.ts';

contarResultado(await comprobarComentarios());
