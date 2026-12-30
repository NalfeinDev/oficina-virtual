export class RequisitoIncumplido extends Error {
  override readonly name = 'RequisitoIncumplido';
}

export async function contarLoQueFalte(guion: () => Promise<void>): Promise<void> {
  try {
    await guion();
  } catch (error) {
    if (!(error instanceof RequisitoIncumplido)) throw error;
    process.stderr.write(`\n✖ ${error.message.replaceAll('\n', '\n  ')}\n\n`);
    process.exitCode = 1;
  }
}
