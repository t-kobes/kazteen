"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Check, Lock, X } from "lucide-react";
import { LineBullet } from "@/components/metro/LineBullet";
import { AccentFlood } from "@/components/metro/AccentFlood";
import { LINES, LINE_BY_ID, isLineId, type LineId } from "@/lib/ent/lines";
import { evaluateScore, type CategoryResult, type FieldResult } from "@/lib/ent/score";
import type { FieldKey } from "@/lib/ent/rules";
import { readJSON, writeJSON } from "@/lib/storage";
import { useHydrated } from "@/lib/hydration";

type Raw = Record<FieldKey, string>;
const EMPTY: Raw = { history: "", math: "", reading: "", p1: "", p2: "" };
const KEY = "ktc:calc:v1";

export function ScoreCalculator() {
  const params = useSearchParams();
  const hydrated = useHydrated();
  const saved = hydrated ? readJSON<{ raw: Raw; line: LineId | "" }>(KEY) : null;
  const fromUrl = params.get("line");
  const initialLine: LineId | "" = fromUrl && isLineId(fromUrl) ? fromUrl : (saved?.line ?? "");
  return (
    <Calculator
      key={`${hydrated ? "client" : "server"}:${fromUrl ?? ""}`}
      initialRaw={{ ...EMPTY, ...(saved?.raw ?? {}) }}
      initialLine={initialLine}
    />
  );
}

function Calculator({ initialRaw, initialLine }: { initialRaw: Raw; initialLine: LineId | "" }) {
  const [raw, setRaw] = useState<Raw>(initialRaw);
  const [line, setLine] = useState<LineId | "">(initialLine);

  useEffect(() => {
    writeJSON(KEY, { raw, line });
  }, [raw, line]);

  const result = useMemo(
    () =>
      evaluateScore(
        Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, v.trim() === "" ? null : Number(v.replace(",", "."))])),
      ),
    [raw],
  );

  const subjects = line ? LINE_BY_ID[line].subjects : null;
  const labelFor = (f: FieldResult) => {
    if (f.key === "p1" && subjects) return subjects[0];
    if (f.key === "p2" && subjects) return subjects[1];
    return f.label;
  };

  return (
    <div className="mx-auto max-w-[1240px] px-5 pt-10 md:px-8 md:pt-14">
      {line && <AccentFlood id={line} />}
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h1 className="display text-[clamp(2.6rem,6.4vw,4.6rem)]">Хватит ли баллов?</h1>
          <p className="mt-5 max-w-[38rem] text-[1.15rem] text-ink-2">
            Введи баллы пробного ЕНТ. У каждого предмета есть свой минимум: если хотя бы один ниже, в конкурс
            не пустят, даже с высоким общим баллом.
          </p>

          <label className="mt-8 block max-w-md">
            <span className="text-[1.05rem] font-[700]">Твоя пара</span>
            <select
              value={line}
              onChange={(e) => setLine(e.target.value as LineId | "")}
              className="mt-2 w-full rounded-[var(--radius-plate)] border-2 border-rule bg-plate px-4 py-3 text-[1.05rem] outline-none focus:border-[var(--accent)]"
            >
              <option value="">Не выбрана</option>
              {LINES.filter((l) => l.subjects).map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>

          <div className="mt-8 divide-y divide-rule border-y-[3px] border-ink">
            {result.fields.map((f) => (
              <Instrument
                key={f.key}
                f={f}
                label={labelFor(f)}
                value={raw[f.key]}
                onChange={(v) => setRaw((r) => ({ ...r, [f.key]: v }))}
              />
            ))}
          </div>

          <button type="button" onClick={() => setRaw(EMPTY)} className="signage mt-4 text-[1.02rem] text-ink-3 underline underline-offset-4 hover:text-ink">
            Очистить
          </button>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-[var(--radius-plate)] bg-ink p-6 text-white lg:sticky lg:top-24">
            <p className="signage text-[1rem] text-white/60">Итого</p>
            <p className="signage tnum mt-1 flex items-baseline gap-2 leading-none" aria-live="polite">
              <span className="text-[5.5rem] font-[800]">{result.total}</span>
              <span className="text-[1.6rem] text-white/50">/ {result.totalMax}</span>
            </p>
            <p className="mt-3 min-h-[3rem] text-white/80">
              {!result.complete
                ? "Заполни все пять предметов — тогда проверим пороги."
                : result.blockedBy.length
                  ? `Ниже минимума: ${result.blockedBy.join(", ")}. С таким результатом в конкурс не пустят.`
                  : "Все минимумы по предметам пройдены."}
            </p>
            {line && (
              <p className="mt-2 flex items-center gap-2 text-white/80">
                <LineBullet id={line} size="sm" /> {LINE_BY_ID[line].name}
              </p>
            )}
            <ul className="mt-6 divide-y divide-white/12 border-t border-white/12">
              {result.categories.map((c) => (
                <CategoryRow key={c.id} c={c} />
              ))}
            </ul>
            <p className="mt-5 text-[0.88rem] text-white/55">
              Пороги — минимум для участия в конкурсе. Проходной балл на грант зависит от вуза и года — спроси
              наставника про конкретную программу.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Instrument({ f, label, value, onChange }: { f: FieldResult; label: string; value: string; onChange: (v: string) => void }) {
  const id = `score-${f.key}`;
  const pct = f.value === null ? 0 : (f.value / f.max) * 100;
  const minPct = (f.min / f.max) * 100;
  const tone = f.status === "below" ? "var(--color-alarm)" : f.status === "ok" && (f.margin ?? 0) <= 2 ? "var(--color-signal)" : "var(--accent)";
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 py-4">
      <label htmlFor={id} className="min-w-0">
        <span className="block text-[1.15rem] font-[700] leading-tight">{label}</span>
        <span className="signage tnum text-[0.95rem] text-ink-3">
          максимум {f.max} · минимум {f.min}
        </span>
      </label>
      <input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d.,-]/g, "").slice(0, 4))}
        placeholder="—"
        aria-describedby={`${id}-state`}
        aria-invalid={f.status === "below" || Boolean(f.error)}
        className="signage tnum w-24 rounded-[var(--radius-plate)] border-2 border-rule bg-plate px-3 py-2 text-right text-[1.6rem] outline-none transition-colors placeholder:text-ink-3 focus:border-[var(--accent)] aria-[invalid=true]:border-alarm"
      />
      <div className="col-span-2">
        <div className="relative h-3 rounded-full bg-mute/60" aria-hidden="true">
          <div className="h-full origin-left rounded-full transition-[transform,background-color] duration-300" style={{ transform: `scaleX(${pct / 100})`, background: tone }} />
          <span className="absolute -top-1 h-5 w-[3px] rounded-full bg-ink" style={{ left: `calc(${minPct}% - 1.5px)` }} />
        </div>
        <p id={`${id}-state`} className="mt-1.5 text-[0.95rem]" style={{ color: f.status === "below" ? "var(--color-alarm)" : undefined }}>
          {f.error
            ? f.error
            : f.status === "empty"
              ? <span className="text-ink-3">Не заполнено</span>
              : f.status === "below"
                ? `Не хватает ${-(f.margin ?? 0)} до минимума`
                : <span className="text-ink-2">Запас над минимумом: +{f.margin}</span>}
        </p>
      </div>
    </div>
  );
}

function CategoryRow({ c }: { c: CategoryResult }) {
  const icon =
    c.status === "pass" ? (
      <Check className="h-5 w-5 text-[#5ee39a]" aria-hidden="true" />
    ) : c.status === "blocked" ? (
      <Lock className="h-5 w-5 text-white/50" aria-hidden="true" />
    ) : c.status === "fail" ? (
      <X className="h-5 w-5 text-signal" aria-hidden="true" />
    ) : (
      <span className="h-2 w-2 rounded-full bg-white/30" aria-hidden="true" />
    );
  const text =
    c.status === "pass"
      ? "проходишь"
      : c.status === "fail"
        ? `не хватает ${c.gap}`
        : c.status === "blocked"
          ? "предмет ниже минимума"
          : "—";
  return (
    <li className="flex items-center gap-3 py-3">
      <span className="flex h-6 w-6 items-center justify-center">{icon}</span>
      <span className="signage tnum w-9 text-[1.5rem] leading-none">{c.threshold}</span>
      <span className="flex-1 leading-tight">{c.label}</span>
      <span className={`signage text-right text-[1rem] ${c.status === "pass" ? "text-[#5ee39a]" : c.status === "fail" ? "text-signal" : "text-white/50"}`}>
        {text}
      </span>
    </li>
  );
}
