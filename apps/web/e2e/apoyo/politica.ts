import type { BrowserContext } from '@playwright/test';

export async function vigilarLaPolitica(contexto: BrowserContext): Promise<string[]> {
  const incumplimientos: string[] = [];
  await contexto.exposeFunction('apuntarIncumplimiento', (incumplimiento: string) => {
    incumplimientos.push(incumplimiento);
  });
  await contexto.addInitScript(() => {
    const apuntar: unknown = Reflect.get(window, 'apuntarIncumplimiento');
    document.addEventListener('securitypolicyviolation', (evento) => {
      const { effectiveDirective, blockedURI, sourceFile } = evento;
      if (typeof apuntar === 'function') {
        Reflect.apply(apuntar, window, [`${effectiveDirective} ${blockedURI} ${sourceFile}`]);
      }
    });
  });
  return incumplimientos;
}
