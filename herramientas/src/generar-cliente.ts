import { generarCliente } from './prisma/migraciones.ts';
import { contarLoQueFalte } from './requisito-incumplido.ts';

await contarLoQueFalte(generarCliente);
