CREATE TYPE "tipo_enlace" AS ENUM ('alta', 'recuperar_contrasena');

CREATE TYPE "tipo_acceso_pendiente" AS ENUM ('codigo', 'alta', 'cambio_totp');

CREATE TYPE "tipo_intento" AS ENUM ('cuenta', 'ip', 'dispositivo', 'recuperacion_cuenta', 'recuperacion_ip');

CREATE TYPE "accion_auditada" AS ENUM ('alta', 'entrar', 'salir', 'identificar_de_nuevo', 'recuperar_contrasena', 'cambiar_contrasena', 'cambiar_segundo_factor', 'crear_codigos_recuperacion', 'usar_codigo_recuperacion', 'confiar_en_dispositivo', 'olvidar_dispositivo', 'cerrar_sesion');

CREATE TYPE "resultado_auditado" AS ENUM ('correcto', 'fallido');

CREATE TABLE "usuarias" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "correo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "contrasena_hash" TEXT,
    "pimienta_version" SMALLINT,
    "totp_cifrado" BYTEA,
    "totp_activado_en" TIMESTAMPTZ(6),
    "totp_ultimo_intervalo" BIGINT,
    "zona_horaria" TEXT NOT NULL DEFAULT 'Europe/Madrid',
    "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuarias_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "sesiones" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "usuaria_id" UUID NOT NULL,
    "identificador_hash" TEXT NOT NULL,
    "dispositivo" TEXT NOT NULL,
    "ultimo_uso_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verificada_en" TIMESTAMPTZ(6),
    "caduca_en" TIMESTAMPTZ(6) NOT NULL,
    "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sesiones_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "dispositivos_confianza" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "usuaria_id" UUID NOT NULL,
    "identificador_hash" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "caduca_en" TIMESTAMPTZ(6) NOT NULL,
    "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dispositivos_confianza_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "codigos_recuperacion" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "usuaria_id" UUID NOT NULL,
    "codigo_hash" TEXT NOT NULL,
    "usado_en" TIMESTAMPTZ(6),
    "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "codigos_recuperacion_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "enlaces_un_uso" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "usuaria_id" UUID NOT NULL,
    "tipo" "tipo_enlace" NOT NULL,
    "identificador_hash" TEXT NOT NULL,
    "caduca_en" TIMESTAMPTZ(6) NOT NULL,
    "usado_en" TIMESTAMPTZ(6),
    "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "enlaces_un_uso_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "accesos_pendientes" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "usuaria_id" UUID NOT NULL,
    "tipo" "tipo_acceso_pendiente" NOT NULL,
    "identificador_hash" TEXT NOT NULL,
    "enlace_id" UUID,
    "contrasena_hash" TEXT,
    "pimienta_version" SMALLINT,
    "totp_cifrado" BYTEA,
    "fallos" SMALLINT NOT NULL DEFAULT 0,
    "caduca_en" TIMESTAMPTZ(6) NOT NULL,
    "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "accesos_pendientes_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "intentos_acceso" (
    "tipo" "tipo_intento" NOT NULL,
    "clave_hash" TEXT NOT NULL,
    "fallos" INTEGER NOT NULL DEFAULT 0,
    "siguiente_intento_en" TIMESTAMPTZ(6),
    "actualizado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "intentos_acceso_pkey" PRIMARY KEY ("tipo","clave_hash")
);

CREATE TABLE "auditoria" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "usuaria_id" UUID,
    "accion" "accion_auditada" NOT NULL,
    "resultado" "resultado_auditado" NOT NULL,
    "peticion_id" UUID,
    "creado_en" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auditoria_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "usuarias_correo_key" ON "usuarias"("correo");

CREATE UNIQUE INDEX "sesiones_identificador_hash_key" ON "sesiones"("identificador_hash");

CREATE INDEX "sesiones_usuaria_id_idx" ON "sesiones"("usuaria_id");

CREATE INDEX "sesiones_caduca_en_idx" ON "sesiones"("caduca_en");

CREATE UNIQUE INDEX "dispositivos_confianza_identificador_hash_key" ON "dispositivos_confianza"("identificador_hash");

CREATE INDEX "dispositivos_confianza_usuaria_id_idx" ON "dispositivos_confianza"("usuaria_id");

CREATE INDEX "dispositivos_confianza_caduca_en_idx" ON "dispositivos_confianza"("caduca_en");

CREATE UNIQUE INDEX "codigos_recuperacion_usuaria_id_codigo_hash_key" ON "codigos_recuperacion"("usuaria_id", "codigo_hash");

CREATE UNIQUE INDEX "enlaces_un_uso_identificador_hash_key" ON "enlaces_un_uso"("identificador_hash");

CREATE INDEX "enlaces_un_uso_caduca_en_idx" ON "enlaces_un_uso"("caduca_en");

CREATE UNIQUE INDEX "accesos_pendientes_identificador_hash_key" ON "accesos_pendientes"("identificador_hash");

CREATE INDEX "accesos_pendientes_usuaria_id_idx" ON "accesos_pendientes"("usuaria_id");

CREATE INDEX "accesos_pendientes_enlace_id_idx" ON "accesos_pendientes"("enlace_id");

CREATE INDEX "accesos_pendientes_caduca_en_idx" ON "accesos_pendientes"("caduca_en");

CREATE INDEX "intentos_acceso_actualizado_en_idx" ON "intentos_acceso"("actualizado_en");

CREATE INDEX "auditoria_usuaria_id_creado_en_idx" ON "auditoria"("usuaria_id", "creado_en");

CREATE INDEX "auditoria_creado_en_idx" ON "auditoria"("creado_en");

ALTER TABLE "sesiones" ADD CONSTRAINT "sesiones_usuaria_id_fkey" FOREIGN KEY ("usuaria_id") REFERENCES "usuarias"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "dispositivos_confianza" ADD CONSTRAINT "dispositivos_confianza_usuaria_id_fkey" FOREIGN KEY ("usuaria_id") REFERENCES "usuarias"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "codigos_recuperacion" ADD CONSTRAINT "codigos_recuperacion_usuaria_id_fkey" FOREIGN KEY ("usuaria_id") REFERENCES "usuarias"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "enlaces_un_uso" ADD CONSTRAINT "enlaces_un_uso_usuaria_id_fkey" FOREIGN KEY ("usuaria_id") REFERENCES "usuarias"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "accesos_pendientes" ADD CONSTRAINT "accesos_pendientes_usuaria_id_fkey" FOREIGN KEY ("usuaria_id") REFERENCES "usuarias"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "accesos_pendientes" ADD CONSTRAINT "accesos_pendientes_enlace_id_fkey" FOREIGN KEY ("enlace_id") REFERENCES "enlaces_un_uso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "auditoria" ADD CONSTRAINT "auditoria_usuaria_id_fkey" FOREIGN KEY ("usuaria_id") REFERENCES "usuarias"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE UNIQUE INDEX "enlaces_un_uso_vivo_key" ON "enlaces_un_uso"("usuaria_id", "tipo") WHERE "usado_en" IS NULL;

ALTER TABLE "usuarias"
  ADD CONSTRAINT "usuarias_correo_check" CHECK ("correo" = lower("correo") AND "correo" ~ '^[^[:space:]@]+@[^[:space:]@]+$'),
  ADD CONSTRAINT "usuarias_nombre_check" CHECK (char_length(btrim("nombre")) BETWEEN 1 AND 100),
  ADD CONSTRAINT "usuarias_contrasena_hash_check" CHECK ("contrasena_hash" LIKE '$argon2id$%'),
  ADD CONSTRAINT "usuarias_pimienta_version_check" CHECK (("contrasena_hash" IS NULL) = ("pimienta_version" IS NULL)),
  ADD CONSTRAINT "usuarias_totp_activado_en_check" CHECK ("totp_activado_en" IS NULL OR ("contrasena_hash" IS NOT NULL AND "totp_cifrado" IS NOT NULL));

ALTER TABLE "sesiones"
  ADD CONSTRAINT "sesiones_identificador_hash_check" CHECK ("identificador_hash" ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT "sesiones_caduca_en_check" CHECK ("caduca_en" > "creado_en");

ALTER TABLE "dispositivos_confianza"
  ADD CONSTRAINT "dispositivos_confianza_identificador_hash_check" CHECK ("identificador_hash" ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT "dispositivos_confianza_caduca_en_check" CHECK ("caduca_en" > "creado_en");

ALTER TABLE "codigos_recuperacion"
  ADD CONSTRAINT "codigos_recuperacion_codigo_hash_check" CHECK ("codigo_hash" ~ '^[0-9a-f]{64}$');

ALTER TABLE "enlaces_un_uso"
  ADD CONSTRAINT "enlaces_un_uso_identificador_hash_check" CHECK ("identificador_hash" ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT "enlaces_un_uso_caduca_en_check" CHECK ("caduca_en" > "creado_en");

ALTER TABLE "accesos_pendientes"
  ADD CONSTRAINT "accesos_pendientes_identificador_hash_check" CHECK ("identificador_hash" ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT "accesos_pendientes_enlace_id_check" CHECK (("tipo" = 'alta') = ("enlace_id" IS NOT NULL)),
  ADD CONSTRAINT "accesos_pendientes_contrasena_hash_check" CHECK ("contrasena_hash" LIKE '$argon2id$%'),
  ADD CONSTRAINT "accesos_pendientes_pimienta_version_check" CHECK (("contrasena_hash" IS NULL) = ("pimienta_version" IS NULL)),
  ADD CONSTRAINT "accesos_pendientes_fallos_check" CHECK ("fallos" >= 0),
  ADD CONSTRAINT "accesos_pendientes_caduca_en_check" CHECK ("caduca_en" > "creado_en");

ALTER TABLE "intentos_acceso"
  ADD CONSTRAINT "intentos_acceso_clave_hash_check" CHECK ("clave_hash" ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT "intentos_acceso_fallos_check" CHECK ("fallos" >= 0);

CREATE FUNCTION public.limpiar_auditoria() RETURNS integer
  LANGUAGE sql
  SECURITY DEFINER
  SET search_path = pg_catalog, pg_temp
BEGIN ATOMIC
  WITH borradas AS (
    DELETE FROM public.auditoria
    WHERE creado_en < now() - make_interval(hours => 90 * 24)
    RETURNING id
  )
  SELECT count(*)::integer FROM borradas;
END;

REVOKE ALL ON FUNCTION public.limpiar_auditoria() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.limpiar_auditoria() TO oficina_app;

GRANT SELECT, INSERT, UPDATE ON "usuarias" TO oficina_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON "sesiones", "codigos_recuperacion", "enlaces_un_uso", "accesos_pendientes", "intentos_acceso" TO oficina_app;
GRANT SELECT, INSERT, DELETE ON "dispositivos_confianza" TO oficina_app;
GRANT SELECT, INSERT ("id", "usuaria_id", "accion", "resultado", "peticion_id") ON "auditoria" TO oficina_app;
