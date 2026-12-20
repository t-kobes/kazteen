"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, Brain, Square } from "lucide-react";
import { KEYS, readJSON } from "@/lib/storage";
import { useHydrated } from "@/lib/hydration";
import { errorText } from "./errors";
import { RichText } from "./RichText";

const SUGGESTIONS = [
  "Хочу в медицину. Какую пару брать и какой нужен балл?",
  "Чем пороговый балл отличается от проходного?",
  "Можно ли поменять пару после первой попытки ЕНТ?",
  "Сколько баллов было нужно на грант по IT в Алматы в прошлом году?",
  "Осталось 4 месяца до ЕНТ. Как распределить подготовку?",
  "Люблю рисовать, но родители против творческих специальностей. Что делать?",
];

const MAX = 1500;

export function MentorChat() {
  const params = useSearchParams();
  const hydrated = useHydrated();
  const [input, setInput] = useState(() => (params.get("q") ?? "").slice(0, MAX));
  const profile = hydrated ? readJSON<{ code: string }>(KEYS.lastResult)?.code : undefined;
  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/mentor" }), []);
  const { messages, sendMessage, status, error, stop, clearError } = useChat({ transport });
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (params.get("q")) inputRef.current?.focus();
  }, [params]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, status]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    clearError();
    sendMessage({ text: t.slice(0, MAX) }, { body: { profile } });
    setInput("");
  };

  return (
    <div className="mx-auto grid max-w-[1240px] gap-10 px-5 pt-10 md:px-8 md:pt-14 lg:grid-cols-12">
      <aside className="lg:col-span-4">
        <div className="lg:sticky lg:top-24">
          <h1 className="display text-[clamp(2.6rem,6vw,4.4rem)]">Наставник</h1>
          <p className="mt-5 text-[1.15rem] text-ink-2">
            Спрашивай про пары, вузы, гранты, сроки и подготовку. Наставник сначала рассуждает, а всё, что
            меняется каждый год, ищет в интернете и показывает источник.
          </p>
          <p className="mt-4 text-[0.95rem] text-ink-3">
            {profile
              ? "Наставник видит результат твоего теста интересов и учитывает его."
              : "Пройди тест интересов — тогда наставник будет учитывать твой профиль."}
          </p>
          <p className="mt-8 border-t border-rule pt-4 text-[0.92rem] text-ink-3">
            Это ИИ (Gemini), он может ошибаться — сверяй важное на testcenter.kz. Если тебе сейчас тяжело,
            позвони на <a href="tel:150" className="font-[700] text-ink underline">150</a> — бесплатно и
            круглосуточно.
          </p>
        </div>
      </aside>

      <section aria-label="Диалог" className="flex min-h-[70dvh] flex-col lg:col-span-8">
        <div className="flex-1 space-y-6" aria-live="polite" aria-busy={busy}>
          {messages.length === 0 && (
            <div>
              <h2 className="text-[1.3rem] font-[800]">С чего начать</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => send(s)}
                      className="h-full w-full rounded-[var(--radius-plate)] border-2 border-rule bg-plate px-4 py-3 text-left text-[1.02rem] transition-colors hover:border-ink"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {messages.map((m) => (
            <Message key={m.id} message={m} streaming={busy && m.id === messages.at(-1)?.id} />
          ))}

          {status === "submitted" && (
            <p className="signage flex items-center gap-2 text-[1.05rem] text-ink-3">
              <Brain className="h-5 w-5 animate-pulse text-[var(--accent)]" aria-hidden="true" /> Думает…
            </p>
          )}
          {error && (
            <p role="alert" className="rounded-[var(--radius-plate)] border-2 border-alarm px-4 py-3 text-alarm">
              {errorText(error)}
            </p>
          )}
          <div ref={endRef} />
        </div>

        <form
          className="sticky bottom-0 mt-8 bg-ground pb-5 pt-3"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <div className="flex items-end gap-2 rounded-[22px] border-2 border-ink bg-plate p-2 focus-within:border-[var(--accent)]">
            <label htmlFor="mentor-input" className="sr-only">
              Вопрос наставнику
            </label>
            <textarea
              id="mentor-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, MAX))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send(input);
                }
              }}
              rows={1}
              placeholder="Спроси про пару, вуз или грант"
              className="max-h-48 min-h-[2.75rem] flex-1 resize-none bg-transparent px-3 py-2.5 text-[1.05rem] outline-none [field-sizing:content] placeholder:text-ink-3"
            />
            {busy ? (
              <button
                type="button"
                onClick={() => stop()}
                aria-label="Остановить ответ"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-white"
              >
                <Square className="h-4 w-4" fill="currentColor" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="submit"
                aria-label="Отправить"
                disabled={!input.trim()}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--on-accent)] transition-opacity disabled:opacity-40"
              >
                <ArrowUp className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="signage tnum mt-1.5 text-right text-[0.85rem] text-ink-3">
            {input.length > MAX * 0.8 ? `${input.length}/${MAX}` : "Enter — отправить, Shift+Enter — новая строка"}
          </p>
        </form>
      </section>
    </div>
  );
}

function Message({ message, streaming }: { message: UIMessage; streaming: boolean }) {
  if (message.role === "user") {
    const text = message.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
    return <p className="ml-auto max-w-[36rem] whitespace-pre-wrap rounded-[18px] rounded-br-[6px] bg-ink px-5 py-3.5 text-white">{text}</p>;
  }

  const reasoning = message.parts.filter((p) => p.type === "reasoning").map((p) => p.text).join("\n\n");
  const text = message.parts.filter((p) => p.type === "text").map((p) => p.text).join("");
  const sources = message.parts.filter((p) => p.type === "source-url");
  const unique = sources.filter((s, i) => sources.findIndex((x) => x.url === s.url) === i);

  return (
    <article className="max-w-[44rem]">
      {reasoning && (
        <details className="mb-3 rounded-[var(--radius-plate)] border border-rule bg-plate px-4 py-2.5" open={streaming && !text}>
          <summary className="signage flex cursor-pointer list-none items-center gap-2 text-[1rem] text-ink-3">
            <Brain className={`h-4 w-4 ${streaming && !text ? "animate-pulse text-[var(--accent)]" : ""}`} aria-hidden="true" />
            {streaming && !text ? "Думает…" : "Ход мысли"}
          </summary>
          <p className="mt-2 max-h-56 overflow-y-auto whitespace-pre-wrap text-[0.93rem] text-ink-3">{reasoning}</p>
        </details>
      )}
      {text && <RichText text={text} />}
      {unique.length > 0 && (
        <ol className="mt-4 flex flex-wrap gap-1.5" aria-label="Источники">
          {unique.slice(0, 8).map((s, i) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener"
                className="signage inline-flex max-w-[16rem] items-center gap-1.5 truncate rounded-full border border-rule bg-plate px-3 py-1 text-[0.92rem] hover:border-ink"
              >
                <span className="tnum text-ink-3">{i + 1}</span>
                <span className="truncate">{s.title || hostname(s.url)}</span>
              </a>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
