import { ejecutarPrisma } from './prisma/migraciones.ts';
import { contarLoQueFalte } from './requisito-incumplido.ts';

await contarLoQueFalte(async () => {
  const { codigo } = await ejecutarPrisma(process.argv.slice(2), { enLaTerminal: true });
  process.exitCode = codigo ?? 1;
});
