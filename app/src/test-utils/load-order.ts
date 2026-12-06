/**
 * Döngüsel import taklidi: modül yüklenirken bazı dışa aktarımlar henüz `undefined`dır,
 * döngü tamamlanınca dolar. `ready()` çağrılana kadar verilen adlar `undefined` döner.
 * Kullanım: `jest.doMock(yol, () => notYetLoaded(gerçekModül, ['AD'], durum))`.
 */
export type LoadState = { loaded: boolean };

export function notYetLoaded<T extends object>(actual: T, names: string[], state: LoadState): T {
  const copy: Record<string, unknown> = { ...(actual as Record<string, unknown>) };
  for (const name of names) {
    Object.defineProperty(copy, name, {
      enumerable: true,
      get: () => (state.loaded ? (actual as Record<string, unknown>)[name] : undefined),
    });
  }
  return copy as T;
}
