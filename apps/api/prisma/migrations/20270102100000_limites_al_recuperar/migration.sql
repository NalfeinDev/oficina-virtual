ALTER TYPE "tipo_intento" ADD VALUE 'recuperacion_cuenta_origen';

ALTER TYPE "tipo_intento" ADD VALUE 'recuperacion_conocido';

DROP INDEX "enlaces_un_uso_vivo_key";

CREATE UNIQUE INDEX "enlaces_un_uso_alta_viva_key" ON "enlaces_un_uso"("usuaria_id") WHERE "usado_en" IS NULL AND "tipo" = 'alta';

CREATE INDEX "enlaces_un_uso_usuaria_id_idx" ON "enlaces_un_uso"("usuaria_id");
