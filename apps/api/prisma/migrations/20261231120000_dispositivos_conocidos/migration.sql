ALTER TYPE "tipo_intento" ADD VALUE 'codigo_fallido';

CREATE TABLE "dispositivos_conocidos" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "usuaria_id" UUID NOT NULL,
    "identificador_hash" TEXT NOT NULL,
    "caduca_en" TIMESTAMPTZ(6) NOT NULL,
    "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dispositivos_conocidos_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "dispositivos_conocidos_identificador_hash_key" ON "dispositivos_conocidos"("identificador_hash");

CREATE INDEX "dispositivos_conocidos_usuaria_id_idx" ON "dispositivos_conocidos"("usuaria_id");

CREATE INDEX "dispositivos_conocidos_caduca_en_idx" ON "dispositivos_conocidos"("caduca_en");

ALTER TABLE "dispositivos_conocidos" ADD CONSTRAINT "dispositivos_conocidos_usuaria_id_fkey" FOREIGN KEY ("usuaria_id") REFERENCES "usuarias"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "dispositivos_conocidos"
  ADD CONSTRAINT "dispositivos_conocidos_identificador_hash_check" CHECK ("identificador_hash" ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT "dispositivos_conocidos_caduca_en_check" CHECK ("caduca_en" > "creado_en");

GRANT SELECT, INSERT, UPDATE, DELETE ON "dispositivos_conocidos" TO oficina_app;
