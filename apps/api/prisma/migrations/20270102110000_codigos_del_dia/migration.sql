ALTER TYPE "tipo_intento" ADD VALUE 'codigo_del_dia';

ALTER TABLE "usuarias" ADD COLUMN "codigo_cerrado_en" TIMESTAMPTZ(6);
