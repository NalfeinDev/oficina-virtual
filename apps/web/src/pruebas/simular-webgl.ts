import { onTestFinished } from 'vitest';

export function simularWebGL(contexto: object | null): void {
  const original: unknown = Reflect.get(HTMLCanvasElement.prototype, 'getContext');
  ponerGetContext(() => contexto);
  onTestFinished(() => ponerGetContext(original));
}

function ponerGetContext(value: unknown): void {
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    writable: true,
    value,
  });
}
