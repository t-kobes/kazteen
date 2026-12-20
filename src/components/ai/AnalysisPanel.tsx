"use client";

import Link from "next/link";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, parsePartialJson } from "ai";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Brain, RotateCcw, Sparkles } from "lucide-react";
import { LineBullet } from "@/components/metro/LineBullet";
import { Button } from "@/components/ui/Button";
import { LINE_BY_ID, LINES, isLineId } from "@/lib/ent/lines";
import type { Analysis, Questionnaire } from "@/lib/ai/analysis-schema";
import type { LineMatch } from "@/lib/riasec/match";
import type { Profile } from "@/lib/riasec/score";
import { KEYS, readJSON, writeJSON } from "@/lib/storage";
import { useHydrated } from "@/lib/hydration";
import { errorText } from "./errors";
import { StepsToPlan } from "./StepsToPlan";

const SUBJECTS = [
  "Математика", "Физика", "Информатика", "Химия", "Биология", "География",
  "Всемирная история", "История Казахстана", "Основы права", "Иностранный язык",
  "Казахский язык", "Русский язык", "Литература", "Искусство", "Спорт",
];

const DEFAULT_Q: Questionnaire = {
  grade: "10",
  city: "",
  strong: [],
  weak: [],
  mockScore: null,
  pair: "unknown",
  relocate: "maybe",
  paid: "maybe",
  dream: "",
};

type PartialAnalysis = {
  summary?: string;
  directions?: Partial<Analysis["directions"][number]>[];
  pairAdvice?: string;
  scoreTarget?: string;
  nextSteps?: Partial<Analysis["nextSteps"][number]>[];
  askMentor?: string[];
};

export function AnalysisPanel(props: { code: string; profile: Profile; matches: LineMatch[] }) {
  const hydrated = useHydrated();
  const saved = hydrated ? readJSON<Questionnaire>(KEYS.questionnaire) : null;
  return <Panel key={hydrated ? "client" : "server"} code={props.code} initial={{ ...DEFAULT_Q, ...(saved ?? {}) }} />;
}

function Panel({ code, initial }: { code: string; initial: Questionnaire }) {
  const [q, setQ] = useState<Questionnaire>(initial);
  const [analysis, setAnalysis] = useState<PartialAnalysis | null>(null);
  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/analysis" }), []);
  const { messages, sendMessage, status, error, setMessages, stop } = useChat({ transport });

  const assistant = messages.findLast((m) => m.role === "assistant");
  const reasoning = assistant?.parts.filter((p) => p.type === "reasoning").map((p) => p.text).join("\n\n") ?? "";
  const json = assistant?.parts.filter((p) => p.type === "text").map((p) => p.text).join("") ?? "";

  useEffect(() => {
    if (!json) return;
    let cancelled = false;
    parsePartialJson(json).then(({ value }) => {
      if (!cancelled && value && typeof value === "object") setAnalysis(value as PartialAnalysis);
    });
    return () => {
      cancelled = true;
    };
  }, [json]);

  const busy = status === "submitted" || status === "streaming";
  const started = messages.length > 0;

  const run = () => {
    writeJSON(KEYS.questionnaire, q);
    setAnalysis(null);
    setMessages([]);
    sendMessage({ text: "Разбор" }, { body: { code, questionnaire: q } });
  };

  const reset = () => {
    stop();
    setMessages([]);
    setAnalysis(null);
  };

  return (
    <section aria-labelledby="ai-title" className="mt-24 rounded-[var(--radius-plate)] bg-plate p-5 shadow-[0_1px_0_rgba(18,22,25,0.06),0_24px_48px_-32px_rgba(18,22,25,0.35)] md:p-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="ai-title" className="display max-w-[18ch] text-[clamp(2rem,4.4vw,3.2rem)]">
          Разбор с наставником
        </h2>
        {started && !busy && (
          <button type="button" onClick={reset} className="signage inline-flex items-center gap-1.5 text-[1.05rem] text-ink-3 hover:text-ink">
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Изменить ответы
          </button>
        )}
      </div>

      {!started ? (
        <QuestionnaireForm q={q} setQ={setQ} onSubmit={run} />
      ) : (
        <div className="mt-8" aria-busy={busy}>
          <ThinkingTrace text={reasoning} busy={busy && !json} />
          {error && <p role="alert" className="mt-6 rounded-[var(--radius-plate)] border-2 border-alarm px-4 py-3 text-alarm">{errorText(error)}</p>}
          {analysis && <AnalysisView a={analysis} />}
          {!busy && analysis?.nextSteps && analysis.nextSteps.length > 0 && <StepsToPlan steps={analysis.nextSteps} />}
          {!busy && analysis && (
            <p className="mt-10 border-t border-rule pt-4 text-[0.92rem] text-ink-3">
              Разбор сделал ИИ (Gemini) по твоим ответам и справке KTC о ЕНТ. Это ориентир, а не решение. Коды
              программ и проходные баллы сверяй на testcenter.kz и сайтах вузов.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function ThinkingTrace({ text, busy }: { text: string; busy: boolean }) {
  if (!text && !busy) return null;
  return (
    <details className="group rounded-[var(--radius-plate)] border border-rule bg-ground px-4 py-3" open={busy}>
      <summary className="signage flex cursor-pointer list-none items-center gap-2 text-[1.05rem] text-ink-2">
        <Brain className={`h-5 w-5 ${busy ? "animate-pulse text-[var(--accent)]" : ""}`} aria-hidden="true" />
        {busy ? "Наставник думает…" : "Как думал наставник"}
      </summary>
      {text && <p className="mt-3 max-h-48 overflow-y-auto whitespace-pre-wrap text-[0.95rem] text-ink-3">{text}</p>}
    </details>
  );
}

function AnalysisView({ a }: { a: PartialAnalysis }) {
  return (
    <div className="mt-8">
      {a.summary && <p className="max-w-[48rem] text-[1.35rem] leading-[1.45] font-[500]">{a.summary}</p>}

      {a.directions && a.directions.length > 0 && (
        <ol className="mt-10 space-y-6">
          {a.directions.map((d, i) =>
            d?.title ? (
              <li key={i} className="grid gap-4 border-t-[3px] border-ink pt-5 md:grid-cols-12">
                <div className="flex items-start gap-3 md:col-span-4">
                  {d.line && isLineId(d.line) && <LineBullet id={d.line} size="lg" />}
                  <div>
                    <h3 className="text-[1.35rem] font-[800] leading-tight">{d.title}</h3>
                    {d.line && isLineId(d.line) && <p className="text-[0.95rem] text-ink-3">{LINE_BY_ID[d.line].name}</p>}
                  </div>
                </div>
                <div className="space-y-3 md:col-span-8">
                  {d.why && <p>{d.why}</p>}
                  {d.specialties && d.specialties.length > 0 && (
                    <ul className="flex flex-wrap gap-1.5">
                      {d.specialties.filter(Boolean).map((s) => (
                        <li key={s} className="rounded-full border border-rule bg-ground px-3 py-1 text-[0.95rem]">
                          {s}
                        </li>
                      ))}
                    </ul>
                  )}
                  {d.watchOut && (
                    <p className="flex gap-2 text-ink-2">
                      <span aria-hidden="true" className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-signal" />
                      <span>
                        <span className="sr-only">Учти: </span>
                        {d.watchOut}
                      </span>
                    </p>
                  )}
                </div>
              </li>
            ) : null,
          )}
        </ol>
      )}

      {(a.pairAdvice || a.scoreTarget) && (
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {a.pairAdvice && (
            <div className="rounded-[var(--radius-plate)] bg-ground p-5">
              <h3 className="signage text-[1.1rem] text-ink-3">Какую пару брать</h3>
              <p className="mt-2">{a.pairAdvice}</p>
            </div>
          )}
          {a.scoreTarget && (
            <div className="rounded-[var(--radius-plate)] bg-ground p-5">
              <h3 className="signage text-[1.1rem] text-ink-3">Цель по баллам</h3>
              <p className="mt-2">{a.scoreTarget}</p>
            </div>
          )}
        </div>
      )}

      {a.nextSteps && a.nextSteps.length > 0 && (
        <div className="mt-12">
          <h3 className="text-[1.6rem] font-[800]">Следующие шаги</h3>
          <ol className="relative mt-6 space-y-6 pl-10">
            <span aria-hidden="true" className="absolute bottom-2 left-[11px] top-2 w-[5px] rounded-full bg-[var(--accent)]" />
            {a.nextSteps.map((s, i) =>
              s?.title ? (
                <li key={i} className="relative">
                  <span aria-hidden="true" className="absolute -left-10 top-0.5 h-7 w-7 rounded-full border-[5px] border-ink bg-white" />
                  <p className="signage text-[1rem] text-ink-3">{s.when}</p>
                  <p className="text-[1.15rem] font-[700]">{s.title}</p>
                  {s.detail && <p className="mt-1 text-ink-2">{s.detail}</p>}
                </li>
              ) : null,
            )}
          </ol>
        </div>
      )}

      {a.askMentor && a.askMentor.length > 0 && (
        <div className="mt-12">
          <h3 className="signage text-[1.1rem] text-ink-3">Спроси дальше</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {a.askMentor.filter(Boolean).map((question) => (
              <li key={question}>
                <Link
                  href={`/mentor?q=${encodeURIComponent(question)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-4 py-2 text-[1rem] font-[600] transition-colors hover:bg-ink hover:text-white"
                >
                  {question} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function QuestionnaireForm({
  q,
  setQ,
  onSubmit,
}: {
  q: Questionnaire;
  setQ: (q: Questionnaire) => void;
  onSubmit: () => void;
}) {
  const set = <K extends keyof Questionnaire>(k: K, v: Questionnaire[K]) => setQ({ ...q, [k]: v });
  const toggle = (k: "strong" | "weak", s: string) =>
    set(k, q[k].includes(s) ? q[k].filter((x) => x !== s) : [...q[k], s].slice(0, 6));

  return (
    <form
      className="mt-6"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <p className="max-w-[46rem] text-[1.1rem] text-ink-2">
        Тест знает твои интересы, но не знает оценки, город и планы семьи. Ответь на несколько вопросов, и
        наставник на Gemini соберёт личный разбор: направления, пару, цель по баллам и шаги с датами.
        Ничего не сохраняется на сервере.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <Segmented
          legend="Где учишься"
          value={q.grade}
          onChange={(v) => set("grade", v)}
          options={[
            ["8", "8 класс"],
            ["9", "9"],
            ["10", "10"],
            ["11", "11"],
            ["college", "Колледж"],
          ]}
        />
        <label className="block">
          <span className="text-[1.05rem] font-[700]">Город</span>
          <input
            value={q.city}
            onChange={(e) => set("city", e.target.value)}
            maxLength={60}
            placeholder="Например, Шымкент"
            className="mt-2 w-full rounded-[var(--radius-plate)] border-2 border-rule bg-plate px-4 py-3 text-[1.05rem] outline-none transition-colors placeholder:text-ink-3 focus:border-[var(--accent)]"
          />
        </label>

        <Chips legend="Что даётся легко" selected={q.strong} onToggle={(s) => toggle("strong", s)} />
        <Chips legend="Что даётся тяжело" selected={q.weak} onToggle={(s) => toggle("weak", s)} />

        <label className="block">
          <span className="text-[1.05rem] font-[700]">Балл пробного ЕНТ</span>
          <span className="block text-[0.95rem] text-ink-3">Если писал(а). Из 140.</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={140}
            value={q.mockScore ?? ""}
            onChange={(e) => {
              const n = e.target.value === "" ? null : Math.max(0, Math.min(140, Math.round(Number(e.target.value))));
              set("mockScore", Number.isNaN(n) ? null : n);
            }}
            className="tnum mt-2 w-40 rounded-[var(--radius-plate)] border-2 border-rule bg-plate px-4 py-3 text-[1.05rem] outline-none focus:border-[var(--accent)]"
          />
        </label>

        <label className="block">
          <span className="text-[1.05rem] font-[700]">Пара уже выбрана?</span>
          <select
            value={q.pair}
            onChange={(e) => set("pair", e.target.value as Questionnaire["pair"])}
            className="mt-2 w-full rounded-[var(--radius-plate)] border-2 border-rule bg-plate px-4 py-3 text-[1.05rem] outline-none focus:border-[var(--accent)]"
          >
            <option value="unknown">Ещё нет</option>
            {LINES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </label>

        <Segmented
          legend="Готов(а) уехать учиться в другой город?"
          value={q.relocate}
          onChange={(v) => set("relocate", v)}
          options={[
            ["yes", "Да"],
            ["maybe", "Не знаю"],
            ["no", "Нет"],
          ]}
        />
        <Segmented
          legend="Платное обучение — вариант?"
          value={q.paid}
          onChange={(v) => set("paid", v)}
          options={[
            ["yes", "Да"],
            ["maybe", "Не знаю"],
            ["no", "Только грант"],
          ]}
        />

        <label className="block lg:col-span-2">
          <span className="text-[1.05rem] font-[700]">Своими словами</span>
          <span className="block text-[0.95rem] text-ink-3">Кем хочется быть, что нравится, что смущает. Необязательно.</span>
          <textarea
            value={q.dream}
            onChange={(e) => set("dream", e.target.value)}
            maxLength={240}
            rows={3}
            placeholder="Например: люблю биологию, но боюсь крови. Нравится помогать людям."
            className="mt-2 w-full resize-y rounded-[var(--radius-plate)] border-2 border-rule bg-plate px-4 py-3 text-[1.05rem] outline-none placeholder:text-ink-3 focus:border-[var(--accent)]"
          />
          <span className="signage tnum mt-1 block text-right text-[0.9rem] text-ink-3">{q.dream.length}/240</span>
        </label>
      </div>

      <Button type="submit" className="mt-6">
        <Sparkles className="h-5 w-5" aria-hidden="true" /> Получить разбор
      </Button>
    </form>
  );
}

function Segmented<T extends string>({
  legend,
  value,
  onChange,
  options,
}: {
  legend: string;
  value: T;
  onChange: (v: T) => void;
  options: [T, string][];
}) {
  return (
    <fieldset>
      <legend className="text-[1.05rem] font-[700]">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {options.map(([v, label]) => (
          <label
            key={v}
            className={`cursor-pointer rounded-full border-2 px-4 py-2 text-[1rem] font-[600] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-[var(--accent)] ${
              value === v ? "border-ink bg-ink text-white" : "border-rule bg-plate hover:border-ink"
            }`}
          >
            <input type="radio" className="sr-only" checked={value === v} onChange={() => onChange(v)} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Chips({ legend, selected, onToggle }: { legend: string; selected: string[]; onToggle: (s: string) => void }) {
  return (
    <fieldset>
      <legend className="text-[1.05rem] font-[700]">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {SUBJECTS.map((s) => {
          const on = selected.includes(s);
          return (
            <label
              key={s}
              className={`cursor-pointer rounded-full border-2 px-3 py-1.5 text-[0.95rem] font-[600] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-[var(--accent)] ${
                on ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-rule bg-plate hover:border-ink"
              }`}
            >
              <input type="checkbox" className="sr-only" checked={on} onChange={() => onToggle(s)} />
              {s}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
