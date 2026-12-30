/** Algo que tiene que arreglar una persona: el mensaje dice qué pasa y qué hacer. */
export class RequisitoIncumplido extends Error {
  override readonly name = 'RequisitoIncumplido';
}

/** Ejecuta un guion y, si falta algo, lo cuenta sin la traza del error. */
export async function contarLoQueFalte(guion: () => Promise<void>): Promise<void> {
  try {
    await guion();
  } catch (error) {
    if (!(error instanceof RequisitoIncumplido)) throw error;
    process.stderr.write(`\n✖ ${error.message.replaceAll('\n', '\n  ')}\n\n`);
    process.exitCode = 1;
  }
}
