/** Локальное хранилище с защитой от SSR и битых данных. */
export function readJSON<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* приватный режим или переполнено — тест всё равно работает */
  }
}

export function removeKey(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {}
}

export const KEYS = {
  testProgress: "ktc:test:v1",
  lastResult: "ktc:result:v1",
  questionnaire: "ktc:questionnaire:v1",
} as const;
