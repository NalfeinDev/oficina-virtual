CREATE TYPE "departamento" AS ENUM ('coordinacion', 'salud', 'estudios', 'correo', 'gestiones', 'hogar', 'gastos', 'creativos', 'mascota');

CREATE TYPE "repeticion" AS ENUM ('dia', 'semana', 'mes', 'anio');

CREATE TABLE "tareas" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "usuaria_id" UUID NOT NULL,
    "clave" TEXT NOT NULL,
    "serie_id" UUID,
    "dia_de_la_serie" DATE,
    "texto_cifrado" BYTEA,
    "descripcion_cifrada" BYTEA,
    "departamento" "departamento" NOT NULL,
    "dia" DATE,
    "hora_inicio" TIME(0),
    "hora_fin" TIME(0),
    "repeticion" "repeticion",
    "repite_desde" DATE,
    "repite_hasta" DATE,
    "dias_de_la_semana" SMALLINT[] NOT NULL DEFAULT ARRAY[]::SMALLINT[],
    "por_semana" BOOLEAN NOT NULL DEFAULT false,
    "apuntada_el" DATE NOT NULL,
    "hecha_el" DATE,
    "hecha_a_las" TIME(0),
    "estaba_para" DATE,
    "version" INTEGER NOT NULL DEFAULT 1,
    "borrada_en" TIMESTAMPTZ(6),
    "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tareas_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "palabras_aprendidas" (
    "usuaria_id" UUID NOT NULL,
    "palabras_cifradas" BYTEA NOT NULL,
    "actualizado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "palabras_aprendidas_pkey" PRIMARY KEY ("usuaria_id")
);

CREATE UNIQUE INDEX "tareas_usuaria_id_clave_key" ON "tareas"("usuaria_id", "clave");

CREATE UNIQUE INDEX "tareas_usuaria_id_id_key" ON "tareas"("usuaria_id", "id");

CREATE INDEX "tareas_usuaria_id_serie_id_dia_de_la_serie_idx" ON "tareas"("usuaria_id", "serie_id", "dia_de_la_serie");

CREATE INDEX "tareas_usuaria_id_hecha_el_idx" ON "tareas"("usuaria_id", "hecha_el");

CREATE INDEX "tareas_borrada_en_idx" ON "tareas"("borrada_en");

ALTER TABLE "tareas" ADD CONSTRAINT "tareas_usuaria_id_fkey" FOREIGN KEY ("usuaria_id") REFERENCES "usuarias"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "tareas" ADD CONSTRAINT "tareas_usuaria_id_serie_id_fkey" FOREIGN KEY ("usuaria_id", "serie_id") REFERENCES "tareas"("usuaria_id", "id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "palabras_aprendidas" ADD CONSTRAINT "palabras_aprendidas_usuaria_id_fkey" FOREIGN KEY ("usuaria_id") REFERENCES "usuarias"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "tareas"
  ADD CONSTRAINT "tareas_clave_check" CHECK ("clave" ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}(@\d{4}-\d{2}-\d{2})?$'),
  ADD CONSTRAINT "tareas_serie_check" CHECK (("serie_id" IS NULL) = ("dia_de_la_serie" IS NULL) AND ("serie_id" IS NULL) = ("clave" !~ '@')),
  ADD CONSTRAINT "tareas_repeticion_check" CHECK (
    ("repeticion" IS NULL AND "repite_desde" IS NULL AND "repite_hasta" IS NULL AND "dias_de_la_semana" = '{}' AND NOT "por_semana")
    OR ("repeticion" IS NOT NULL AND "repite_desde" IS NOT NULL AND "dia" IS NOT NULL AND "hecha_el" IS NULL AND "serie_id" IS NULL)
  ),
  ADD CONSTRAINT "tareas_pauta_check" CHECK (
    ("dias_de_la_semana" = '{}' OR "repeticion" = 'semana')
    AND (NOT "por_semana" OR "repeticion" = 'mes')
    AND "dias_de_la_semana" <@ ARRAY[0, 1, 2, 3, 4, 5, 6]::SMALLINT[]
  ),
  ADD CONSTRAINT "tareas_texto_check" CHECK (
    ("texto_cifrado" IS NULL) = ("descripcion_cifrada" IS NULL)
    AND ("texto_cifrado" IS NOT NULL OR ("borrada_en" IS NOT NULL AND "serie_id" IS NOT NULL))
  ),
  ADD CONSTRAINT "tareas_horas_check" CHECK ("hora_fin" IS NULL OR ("hora_inicio" IS NOT NULL AND "hora_fin" <> "hora_inicio")),
  ADD CONSTRAINT "tareas_hecha_check" CHECK ("hecha_a_las" IS NULL OR "hecha_el" IS NOT NULL),
  ADD CONSTRAINT "tareas_version_check" CHECK ("version" > 0);

GRANT SELECT, INSERT, UPDATE, DELETE ON "tareas", "palabras_aprendidas" TO oficina_app;
