import "server-only";

/**
 * Ограничение частоты запросов к ИИ. В памяти инстанса — защита от случайных
 * повторов; общий счётчик в базе подключается в `consume` при наличии DATABASE_URL.
 */
const buckets = new Map<string, { start: number; count: number }>();

export interface Limit {
  key: string;
  max: number;
  windowMs: number;
}

export function consumeLocal({ key, max, windowMs }: Limit): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now - b.start >= windowMs) {
    buckets.set(key, { start: now, count: 1 });
    return { ok: true, retryAfter: 0 };
  }
  if (b.count >= max) return { ok: false, retryAfter: Math.ceil((b.start + windowMs - now) / 1000) };
  b.count += 1;
  return { ok: true, retryAfter: 0 };
}

export function clientKey(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "local").trim();
}
