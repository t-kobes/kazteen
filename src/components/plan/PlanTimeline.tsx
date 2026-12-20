"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { addPlanItems, deletePlanItem, togglePlanItem } from "@/app/actions";
import { Button } from "@/components/ui/Button";

export type TimelineStop =
  | { kind: "calendar"; id: string; title: string; detail?: string; date: string; end: string; active: boolean }
  | { kind: "item"; id: string; title: string; detail?: string; date: string | null; done: boolean; source: "user" | "ai" };

const fmt = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", timeZone: "Asia/Almaty" });
const fmtYear = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Almaty" });

export function PlanTimeline({ stops, nowIso }: { stops: TimelineStop[]; nowIso: string }) {
  const [optimistic, setOptimistic] = useOptimistic(stops, (state, patch: { id: string; done?: boolean; remove?: boolean }) =>
    patch.remove
      ? state.filter((s) => s.id !== patch.id)
      : state.map((s) => (s.kind === "item" && s.id === patch.id ? { ...s, done: patch.done ?? s.done } : s)),
  );
  const [, start] = useTransition();
  const now = new Date(nowIso).getTime();
  const nowYear = new Date(nowIso).getFullYear();

  const dated = optimistic.filter((s) => s.date).sort((a, b) => new Date(a.date!).getTime() - new Date(b.date!).getTime());
  const undated = optimistic.filter((s) => !s.date);
  const todayIndex = dated.findIndex((s) => new Date(s.date!).getTime() > now);

  const label = (iso: string) => {
    const d = new Date(iso);
    return d.getFullYear() === nowYear ? fmt.format(d) : fmtYear.format(d);
  };

  const renderStop = (s: TimelineStop) => {
    if (s.kind === "calendar") {
      return (
        <li key={s.id} className="relative pb-7 pl-12">
          <span aria-hidden="true" className={`absolute left-[3px] top-1 h-6 w-6 rounded-full border-[5px] ${s.active ? "border-signal bg-ink" : "border-ink bg-white"}`} />
          <p className="signage text-[1rem] text-ink-3">
            {label(s.date)} – {label(s.end)}
            {s.active && <span className="ml-2 rounded-full bg-ink px-2 py-0.5 text-[0.85rem] text-signal">идёт сейчас</span>}
          </p>
          <p className="text-[1.15rem] font-[700]">{s.title}</p>
          {s.detail && <p className="text-[0.98rem] text-ink-3">{s.detail}</p>}
        </li>
      );
    }
    return (
      <li key={s.id} className="group relative pb-7 pl-12">
        <label className="absolute left-0 top-0 flex h-8 w-8 cursor-pointer items-center justify-center">
          <input
            type="checkbox"
            checked={s.done}
            onChange={(e) => {
              const done = e.target.checked;
              start(async () => {
                setOptimistic({ id: s.id, done });
                await togglePlanItem(s.id, done);
              });
            }}
            className="peer sr-only"
          />
          <span aria-hidden="true" className="h-6 w-6 rounded-[6px] border-[3px] border-ink bg-white transition-colors peer-checked:border-[var(--accent)] peer-checked:bg-[var(--accent)] peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--accent)]" />
          <span className="sr-only">{s.done ? "Отметить как невыполненное" : "Отметить как выполненное"}: {s.title}</span>
        </label>
        {s.date && <p className="signage text-[1rem] text-ink-3">{label(s.date)}</p>}
        <p className={`text-[1.12rem] font-[700] ${s.done ? "text-ink-3 line-through" : ""}`}>{s.title}</p>
        {s.detail && <p className="text-[0.98rem] text-ink-2">{s.detail}</p>}
        <button
          type="button"
          onClick={() =>
            start(async () => {
              setOptimistic({ id: s.id, remove: true });
              await deletePlanItem(s.id);
            })
          }
          className="mt-1 inline-flex items-center gap-1 text-[0.9rem] text-ink-3 opacity-70 hover:text-alarm hover:opacity-100 focus-visible:opacity-100"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Удалить
        </button>
      </li>
    );
  };

  return (
    <div>
      <AddItem />
      <ol className="relative mt-10" aria-label="План по датам">
        <span aria-hidden="true" className="absolute bottom-0 left-[12px] top-2 w-[6px] rounded-full bg-[var(--accent)] opacity-90" />
        {dated.map((s, i) => (
          <PlanRow key={s.id} showToday={i === todayIndex} today={fmt.format(new Date(nowIso))}>
            {renderStop(s)}
          </PlanRow>
        ))}
        {todayIndex === -1 && <TodayMarker today={fmt.format(new Date(nowIso))} />}
        {undated.length > 0 && (
          <>
            <li className="relative pb-4 pl-12 pt-2">
              <p className="signage text-[1.05rem] text-ink-3">Без даты</p>
            </li>
            {undated.map(renderStop)}
          </>
        )}
      </ol>
    </div>
  );
}

function PlanRow({ showToday, today, children }: { showToday: boolean; today: string; children: React.ReactNode }) {
  return (
    <>
      {showToday && <TodayMarker today={today} />}
      {children}
    </>
  );
}

function TodayMarker({ today }: { today: string }) {
  return (
    <li className="relative pb-7 pl-12" aria-label={`Сегодня, ${today}`}>
      <span aria-hidden="true" className="absolute -left-1 top-2 h-[4px] w-10 rounded-full bg-ink" />
      <p className="signage text-[1.05rem]">Сегодня · {today}</p>
    </li>
  );
}

function AddItem() {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="flex flex-wrap items-end gap-3 rounded-[var(--radius-plate)] bg-plate p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return;
        start(async () => {
          const res = await addPlanItems([{ title: title.trim(), dueDate: date || null }]);
          if (res.ok) {
            setTitle("");
            setDate("");
            setError(null);
          } else setError(res.error);
        });
      }}
    >
      <label className="min-w-[14rem] flex-1">
        <span className="text-[0.98rem] font-[700]">Новый шаг</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={160}
          placeholder="Например, пробный ЕНТ по математике"
          className="mt-1 w-full rounded-[var(--radius-plate)] border-2 border-rule bg-plate px-3 py-2.5 outline-none placeholder:text-ink-3 focus:border-[var(--accent)]"
        />
      </label>
      <label>
        <span className="text-[0.98rem] font-[700]">Дата</span>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="tnum mt-1 block rounded-[var(--radius-plate)] border-2 border-rule bg-plate px-3 py-2.5 outline-none focus:border-[var(--accent)]"
        />
      </label>
      <Button type="submit" disabled={pending || !title.trim()} className="py-2.5">
        <Plus className="h-5 w-5" aria-hidden="true" /> Добавить
      </Button>
      {error && <p role="alert" className="w-full text-alarm">{error}</p>}
    </form>
  );
}
