export function enfocarLaLinea(donde: HTMLElement | null): void {
  donde?.querySelector<HTMLElement>('[data-slot="linea-de-apuntar"]')?.focus();
}
