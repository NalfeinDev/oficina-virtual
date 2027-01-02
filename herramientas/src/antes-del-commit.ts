import { comprobarComentarios } from './comentarios/comentarios-prohibidos.ts';
import { comprobarDocker } from './docker.ts';
import { comprobarDocumentos } from './documentos/comprobar-documentos.ts';
import { sonSoloDocumentos } from './documentos/solo-documentos.ts';
import { listarPreparados } from './cambios/listar-cambios.ts';
import { ejecutarYContar, parteDePnpm, type Parte } from './partes.ts';
import { contarLoQueFalte } from './requisito-incumplido.ts';
import { buscarSecretos } from './secretos.ts';

const PREPARACION = 'Contratos y cliente';

const SECRETOS: Parte = {
  nombre: 'Secretos',
  ejecutar: () => buscarSecretos('lo preparado para el commit'),
};
const DE_DOCUMENTOS: Parte[] = [
  SECRETOS,
  { nombre: 'Formato y enlaces', ejecutar: comprobarDocumentos },
];
const DE_TODO: Parte[] = [
  SECRETOS,
  { nombre: 'Comentarios', ejecutar: comprobarComentarios },
  parteDePnpm(PREPARACION, ['preparar']),
  parteDePnpm('Lint, formato y límites', ['lint'], [PREPARACION]),
  parteDePnpm('Tipos', ['tipos'], [PREPARACION]),
  parteDePnpm('Pruebas unitarias', ['test'], [PREPARACION]),
];

await contarLoQueFalte(async () => {
  await comprobarDocker('buscar secretos antes del commit');
  const preparados = await listarPreparados();
  await ejecutarYContar(sonSoloDocumentos(preparados) ? DE_DOCUMENTOS : DE_TODO);
});
