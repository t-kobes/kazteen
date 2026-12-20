"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { ANSWER_OPTIONS, ITEMS, type Answer } from "@/lib/riasec/items";
import { encodeProfile, isComplete, scoreAnswers } from "@/lib/riasec/score";
import { KEYS, readJSON, removeKey, writeJSON } from "@/lib/storage";
import { useHydrated } from "@/lib/hydration";
import { Button } from "@/components/ui/Button";

type Answers = Partial<Record<number, Answer>>;
interface Progress {
  answers: Answers;
  index: number;
}

const TOTAL = ITEMS.length;

export function InterestTest() {
  const hydrated = useHydrated();
  const saved = hydrated ? readJSON<Progress>(KEYS.testProgress) : null;
  const usable = saved && saved.answers && Object.keys(saved.answers).length > 0 ? saved : null;
  return <TestFlow key={hydrated ? "client" : "server"} saved={usable} />;
}

function TestFlow({ saved }: { saved: Progress | null }) {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Answers>({});
  const [index, setIndex] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const advanceTimer = useRef<number | null>(null);
  const statementRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (started) writeJSON(KEYS.testProgress, { answers, index } satisfies Progress);
  }, [answers, index, started]);

  useEffect(() => {
    if (started) statementRef.current?.focus({ preventScroll: true });
  }, [index, started]);

  const finish = useCallback(
    (final: Answers) => {
      setFinishing(true);
      const profile = scoreAnswers(final);
      const code = encodeProfile(profile);
      writeJSON(KEYS.lastResult, { code, at: new Date().toISOString() });
      removeKey(KEYS.testProgress);
      router.push(`/result?p=${code}`);
    },
    [router],
  );

  const choose = useCallback(
    (value: Answer) => {
      const item = ITEMS[index];
      const next = { ...answers, [item.id]: value };
      setAnswers(next);
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
      advanceTimer.current = window.setTimeout(() => {
        if (isComplete(next)) finish(next);
        else {
          const firstEmpty = ITEMS.findIndex((it, i) => i > index && next[it.id] === undefined);
          setIndex(firstEmpty === -1 ? ITEMS.findIndex((it) => next[it.id] === undefined) : firstEmpty);
        }
      }, 220);
    },
    [answers, finish, index],
  );

  useEffect(() => {
    if (!started || finishing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[1-5]$/.test(e.key)) {
        e.preventDefault();
        choose(Number(e.key) as Answer);
      } else if (e.key === "ArrowLeft" && index > 0) {
        setIndex((i) => i - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, finishing, index, started]);

  const begin = (resume: boolean) => {
    if (resume && saved) {
      setAnswers(saved.answers);
      setIndex(Math.min(saved.index, TOTAL - 1));
    } else {
      setAnswers({});
      setIndex(0);
      removeKey(KEYS.testProgress);
    }
    setStarted(true);
  };

  if (!started) {
    const done = saved ? Object.keys(saved.answers).length : 0;
    return (
      <div className="mx-auto max-w-[860px] px-5 pb-10 pt-12 md:px-8 md:pt-20">
        <h1 className="display text-[clamp(2.8rem,7vw,5rem)]">Тест интересов</h1>
        <p className="mt-6 max-w-[36rem] text-[1.2rem] text-ink-2">
          36 коротких утверждений о занятиях. Отмечай, насколько тебе это интересно, не думая, умеешь ли
          ты это и что скажут другие. Правильных ответов нет. Результат появится сразу, без регистрации.
        </p>
        <ul className="signage mt-8 flex flex-wrap gap-x-8 gap-y-2 text-[1.05rem] text-ink-3">
          <li>≈ 5 минут</li>
          <li>Клавиши 1–5 для ответа</li>
          <li>Прогресс сохраняется</li>
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          {saved && done < TOTAL ? (
            <>
              <Button onClick={() => begin(true)}>
                Продолжить: {done} из {TOTAL} <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Button>
              <Button variant="secondary" onClick={() => begin(false)}>
                Начать заново
              </Button>
            </>
          ) : (
            <Button onClick={() => begin(false)}>
              Начать <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Button>
          )}
        </div>
        <p className="mt-12 max-w-[42rem] text-[0.95rem] text-ink-3">
          Методика: модель профессиональных интересов Холланда (RIASEC) — шесть типов, по шесть
          утверждений на каждый. Формулировки написаны для школьников Казахстана. Тест показывает
          интересы, а не способности; это ориентир для разговора о будущем, а не приговор.
        </p>
      </div>
    );
  }

  const item = ITEMS[index];
  const current = answers[item.id];
  const answered = Object.keys(answers).length;

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-[960px] flex-col px-5 pb-10 pt-8 md:px-8 md:pt-12">
      <h1 className="sr-only">Тест интересов</h1>
      <Progress index={index} answers={answers} onJump={setIndex} />

      <div className="mt-12 flex-1 md:mt-20">
        <p className="signage tnum text-[1.05rem] text-ink-3" aria-live="polite">
          {index + 1} из {TOTAL}
        </p>
        <p
          ref={statementRef}
          tabIndex={-1}
          className="display mt-3 max-w-[22ch] text-[clamp(2rem,5vw,3.6rem)] outline-none"
        >
          {keepHyphens(item.text)}
        </p>

        <fieldset className="mt-10" disabled={finishing}>
          <legend className="text-[1.1rem] text-ink-2">Насколько это тебе интересно?</legend>
          <div className="mt-4 grid gap-2 sm:grid-cols-5">
            {ANSWER_OPTIONS.map((opt) => {
              const selected = current === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`group relative flex cursor-pointer items-center gap-3 rounded-[var(--radius-plate)] border-2 px-4 py-3.5 transition-[background,border-color,transform] duration-150 active:scale-[0.98] sm:flex-col sm:items-start sm:gap-6 sm:py-4 ${
                    selected ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-rule bg-plate hover:border-ink"
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${item.id}`}
                    value={opt.value}
                    checked={selected}
                    onChange={() => choose(opt.value)}
                    className="sr-only"
                  />
                  <span className={`signage tnum text-[1.4rem] leading-none ${selected ? "" : "text-ink-3"}`}>{opt.value}</span>
                  <span className="text-[1.05rem] font-[600] leading-tight">{opt.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="mt-10 flex items-center justify-between gap-4 border-t border-rule pt-5">
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0 || finishing}
          className="signage inline-flex items-center gap-1.5 text-[1.05rem] disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Назад
        </button>
        <p className="signage tnum text-[1rem] text-ink-3">
          {finishing ? "Строим маршрут…" : `Отвечено ${answered}`}
        </p>
        <button
          type="button"
          onClick={() => begin(false)}
          disabled={finishing}
          className="signage inline-flex items-center gap-1.5 text-[1.05rem] text-ink-3 hover:text-ink"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Заново
        </button>
      </div>
    </div>
  );
}

/** Прогресс как линия с 36 станциями. */
function Progress({ index, answers, onJump }: { index: number; answers: Answers; onJump: (i: number) => void }) {
  return (
    <ol className="relative flex items-center justify-between" aria-label="Прогресс теста">
      <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-[4px] -translate-y-1/2 rounded-full bg-mute" />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-1/2 h-[4px] origin-left -translate-y-1/2 rounded-full bg-[var(--accent)] transition-transform duration-500 ease-[var(--ease-out-expo)]"
        style={{ transform: `scaleX(${index / (TOTAL - 1)})` }}
      />
      {ITEMS.map((it, i) => {
        const done = answers[it.id] !== undefined;
        const here = i === index;
        return (
          <li key={it.id} className="relative">
            <button
              type="button"
              onClick={() => (done || here ? onJump(i) : undefined)}
              tabIndex={-1}
              aria-label={`Вопрос ${i + 1}${done ? ", отвечен" : ""}`}
              className={`block rounded-full transition-all duration-300 ${
                here
                  ? "h-4 w-4 border-[3px] border-ink bg-white"
                  : done
                    ? "h-2 w-2 bg-[var(--accent)]"
                    : "h-2 w-2 bg-ground ring-2 ring-mute"
              }`}
            />
          </li>
        );
      })}
    </ol>
  );
}

/** «что-то» не должно разрываться на «что-» и «то». */
function keepHyphens(text: string) {
  return text.split(/(\S+-\S+)/).map((part, i) =>
    /\S+-\S+/.test(part) ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
