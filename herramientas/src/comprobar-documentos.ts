import { contarResultado } from './contar-resultado.ts';
import { comprobarDocumentos } from './documentos/comprobar-documentos.ts';

contarResultado(await comprobarDocumentos());
