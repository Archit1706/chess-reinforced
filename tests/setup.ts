/** In-memory localStorage so persisted stores behave as they do in a browser. */
const data = new Map<string, string>();

Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    clear: () => data.clear(),
  },
});

// zustand's persist middleware reads it from `window`.
Object.defineProperty(globalThis, 'window', { value: { localStorage: globalThis.localStorage } });
