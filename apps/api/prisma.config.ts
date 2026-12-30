import { defineConfig } from 'prisma/config';

const { BD_URL_MIGRACIONES = '', BD_URL_SOMBRA = '', PRISMA_SCHEMA_ENGINE_BINARY } = process.env;
if (!PRISMA_SCHEMA_ENGINE_BINARY) {
  throw new Error('Usa «pnpm prisma» desde la raíz: comprueba el motor antes de ejecutarlo.');
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: BD_URL_MIGRACIONES, shadowDatabaseUrl: BD_URL_SOMBRA },
});
