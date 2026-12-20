import "server-only";
import { google, type GoogleLanguageModelOptions } from "@ai-sdk/google";
import { APICallError, wrapLanguageModel, type LanguageModel, type LanguageModelMiddleware } from "ai";
import { gt, sql } from "drizzle-orm";
import { db, hasDatabase } from "@/lib/db";
import { aiHealth } from "@/lib/db/schema";

/** Основная модель задаётся переменной окружения, чтобы менять её без релиза. */
export const MODEL_ID = process.env.GEMINI_MODEL ?? "gemini-3.5-flash";

/**
 * Запасные модели. Gemini иногда отвечает 503 «high demand» на одну модель,
 * а соседняя в это же время свободна: подростку лучше получить ответ, чем ошибку.
 */
const FALLBACKS = ["gemini-3.7-flash", "gemini-3.8-flash", "gemini-3.5-flash-lite"];

export function hasGeminiKey() {
  return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
}

function overloaded(error: unknown) {
  return APICallError.isInstance(error) && [429, 500, 503, 404].includes(error.statusCode ?? 0);
}

class SilentModelError extends Error {}

/** Модель спецификации v4 — то, что возвращает wrapLanguageModel и что ждёт middleware. */
type ModelV = ReturnType<typeof wrapLanguageModel>;
type StreamParams = Parameters<ModelV["doStream"]>[0];
type StreamResult = Awaited<ReturnType<ModelV["doStream"]>>;
type Part = StreamResult["stream"] extends ReadableStream<infer P> ? P : never;

/** Сколько ждать первый осмысленный фрагмент (мысль или текст), прежде чем идти к следующей модели. */
const FIRST_CHUNK_MS = 18_000;
const CONTENT = new Set(["text-delta", "reasoning-delta", "tool-call", "tool-input-start", "source"]);

/**
 * Под нагрузкой Gemini иногда не отвечает ошибкой, а молчит. Ждём первый фрагмент
 * не дольше FIRST_CHUNK_MS, буферизуем всё до него и отдаём поток дальше как есть.
 */
async function streamWithDeadline(target: ModelV, params: StreamParams): Promise<StreamResult> {
  const ctrl = new AbortController();
  const signal = params.abortSignal ? AbortSignal.any([params.abortSignal, ctrl.signal]) : ctrl.signal;
  const timer = setTimeout(() => ctrl.abort(new SilentModelError("first chunk timeout")), FIRST_CHUNK_MS);
  try {
    const result = await target.doStream({ ...params, abortSignal: signal });
    const reader = result.stream.getReader();
    const buffered: Part[] = [];
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value.type === "error") throw value.error;
      buffered.push(value);
      if (CONTENT.has(value.type)) break;
    }
    clearTimeout(timer);
    const stream = new ReadableStream<Part>({
      start(c) {
        for (const part of buffered) c.enqueue(part);
      },
      async pull(c) {
        const { value, done } = await reader.read();
        if (done) c.close();
        else c.enqueue(value);
      },
      cancel(reason) {
        return reader.cancel(reason);
      },
    });
    return { ...result, stream };
  } catch (error) {
    clearTimeout(timer);
    if (ctrl.signal.aborted && !params.abortSignal?.aborted) throw new SilentModelError("first chunk timeout");
    throw error;
  }
}

/**
 * Предохранитель на инстанс: модель, которая молчит или перегружена, пропускаем
 * несколько минут, чтобы следующие подростки не ждали тот же таймаут.
 */
const COOLDOWN_MS = 5 * 60_000;
const SEARCH_OFF_MS = 10 * 60_000;
const cooling = new Map<string, number>();
let searchOffUntil = 0;
let healthLoadedAt = 0;

/** Подтягиваем, что узнали другие инстансы: не чаще раза в 20 секунд. */
async function loadHealth() {
  if (!hasDatabase() || Date.now() - healthLoadedAt < 20_000) return;
  healthLoadedAt = Date.now();
  try {
    const rows = await db.select().from(aiHealth).where(gt(aiHealth.until, new Date()));
    for (const r of rows) {
      const until = r.until.getTime();
      if (r.key === "search") searchOffUntil = Math.max(searchOffUntil, until);
      else cooling.set(r.key, Math.max(cooling.get(r.key) ?? 0, until));
    }
  } catch {
    /* база недоступна — живём на локальном состоянии */
  }
}

function remember(key: string, until: number) {
  if (key === "search") searchOffUntil = until;
  else cooling.set(key, until);
  if (!hasDatabase()) return;
  const at = new Date(until);
  db.insert(aiHealth)
    .values({ key, until: at })
    .onConflictDoUpdate({ target: aiHealth.key, set: { until: sql`excluded.until` } })
    .catch(() => {});
}

function describe(error: unknown) {
  if (error instanceof SilentModelError) return `молчит дольше ${FIRST_CHUNK_MS / 1000} с`;
  if (APICallError.isInstance(error)) return `HTTP ${error.statusCode}`;
  return error instanceof Error ? error.name : "ошибка";
}

function fallbackTo(next: ModelV | null): LanguageModelMiddleware {
  const recoverable = (error: unknown) => next !== null && (overloaded(error) || error instanceof SilentModelError);
  return {
    specificationVersion: "v4",
    wrapStream: async ({ model: self, params }) => {
      const id = (self as ModelV).modelId;
      await loadHealth();
      const now = Date.now();
      if (next && (cooling.get(id) ?? 0) > now) return next.doStream(params);

      const noSearch = { ...params, tools: undefined, toolChoice: undefined };
      const useSearch = Boolean(params.tools?.length) && searchOffUntil <= now;
      let failure: unknown;
      try {
        return await streamWithDeadline(self as ModelV, params.tools?.length && !useSearch ? noSearch : params);
      } catch (error) {
        failure = error;
      }
      console.warn(`[ai] ${id}: ${describe(failure)}`);
      // Поиск Google требует платного тарифа: без квоты отвечаем без поиска, а не ошибкой.
      if (useSearch && APICallError.isInstance(failure) && failure.statusCode === 429) {
        remember("search", Date.now() + SEARCH_OFF_MS);
        try {
          return await streamWithDeadline(self as ModelV, noSearch);
        } catch (error) {
          failure = error;
          console.warn(`[ai] ${id} без поиска: ${describe(failure)}`);
        }
      }
      if (recoverable(failure)) {
        remember(id, Date.now() + COOLDOWN_MS);
        return next!.doStream(params);
      }
      throw failure;
    },
    wrapGenerate: async ({ doGenerate, params }) => {
      try {
        return await doGenerate();
      } catch (error) {
        if (recoverable(error)) return next!.doGenerate(params);
        throw error;
      }
    },
  };
}

export function model(): LanguageModel {
  const chain = [...new Set([MODEL_ID, ...FALLBACKS])];
  let current: ModelV | null = null;
  for (let i = chain.length - 1; i >= 0; i--) {
    current = wrapLanguageModel({ model: google(chain[i]), middleware: fallbackTo(current) });
  }
  return current!;
}

export function thinking(level: "low" | "medium" | "high"): { google: GoogleLanguageModelOptions } {
  return {
    google: {
      thinkingConfig: { thinkingLevel: level, includeThoughts: true },
    },
  };
}
