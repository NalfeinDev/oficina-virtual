ALTER TABLE "sesiones" ADD COLUMN "dispositivo_id" UUID;

ALTER TABLE "dispositivos_confianza" ADD COLUMN "conocido_id" UUID;

CREATE INDEX "sesiones_dispositivo_id_idx" ON "sesiones"("dispositivo_id");

CREATE INDEX "dispositivos_confianza_conocido_id_idx" ON "dispositivos_confianza"("conocido_id");

ALTER TABLE "sesiones" ADD CONSTRAINT "sesiones_dispositivo_id_fkey" FOREIGN KEY ("dispositivo_id") REFERENCES "dispositivos_confianza"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "dispositivos_confianza" ADD CONSTRAINT "dispositivos_confianza_conocido_id_fkey" FOREIGN KEY ("conocido_id") REFERENCES "dispositivos_conocidos"("id") ON DELETE SET NULL ON UPDATE CASCADE;
