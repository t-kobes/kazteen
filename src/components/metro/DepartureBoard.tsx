"use client";

import { useSyncExternalStore } from "react";
import { formatRange, getSessionStatus, pluralDays, upcomingEvents, type SessionEvent } from "@/lib/ent/calendar";
import { SESSIONS, SOURCES, CHECKED_AT } from "@/lib/ent/rules";

// Дата нужна только в браузере: сервер отдаёт расписание без статусов.
const subscribe = () => () => {};
const getNow = () => Math.floor(Date.now() / 60_000);
const getServerNow = () => null;

export function DepartureBoard({ className = "" }: { className?: string }) {
  const minute = useSyncExternalStore(subscribe, getNow, getServerNow);
  const now = minute === null ? null : new Date(minute * 60_000);
  const status = now ? getSessionStatus(now) : null;
  const events = now ? upcomingEvents(now, 8) : [];

  const rowFor = (sessionId: string) => {
    const mine = events.filter((e) => e.session.id === sessionId);
    return { apply: mine.find((e) => e.kind === "apply"), test: mine.find((e) => e.kind === "test") };
  };

  return (
    <section
      aria-labelledby="board-title"
      className={`overflow-hidden rounded-[var(--radius-plate)] bg-ink text-white shadow-[0_1px_0_rgba(0,0,0,0.2),0_18px_40px_-24px_rgba(18,22,25,0.6)] ${className}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-white/12 px-5 py-3.5">
        <h2 id="board-title" className="signage text-[1.15rem]">
          Табло ЕНТ
        </h2>
        <p className="signage tnum text-[1rem] text-signal" aria-live="polite">
          {status ? headline(status) : "Сверяем дату…"}
        </p>
      </div>

      <div>
        <table className="w-full text-left">
          <thead>
            <tr className="signage text-[0.82rem] text-white/55">
              <th scope="col" className="py-2 pl-4 pr-2 font-[700] sm:px-5">Сессия</th>
              <th scope="col" className="px-2 py-2 font-[700] sm:px-3">Приём заявлений</th>
              <th scope="col" className="px-2 py-2 font-[700] sm:px-3">Тестирование</th>
              <th scope="col" className="hidden px-5 py-2 font-[700] md:table-cell">Для чего</th>
            </tr>
          </thead>
          <tbody className="signage tnum text-[1.02rem]">
            {SESSIONS.map((s) => {
              const { apply, test } = rowFor(s.id);
              const live = status && status.session.id === s.id;
              return (
                <tr key={s.id} className={`border-t border-white/8 ${live ? "bg-white/[0.06]" : ""}`}>
                  <th scope="row" className="py-2.5 pl-4 pr-2 font-[800] sm:px-5">
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full ${live ? "bg-signal ring-2 ring-signal/35 ring-offset-2 ring-offset-ink" : "bg-white/20"}`}
                      />
                      {s.name}
                    </span>
                  </th>
                  <Cell event={apply} fallback={fixedRange(s.apply.from, s.apply.to)} />
                  <Cell event={test} fallback={fixedRange(s.test.from, s.test.to)} />
                  <td className="hidden px-5 py-2.5 font-sans text-[0.95rem] font-normal text-white/70 md:table-cell">{s.purpose}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="border-t border-white/12 px-5 py-2.5 text-[0.85rem] text-white/55">
        По действующим правилам ЕНТ, сверено {CHECKED_AT.split("-").reverse().join(".")}. Точный календарь года публикует{" "}
        <a href={SOURCES.testcenter.url} target="_blank" rel="noopener" className="underline hover:text-white">
          НЦТ
        </a>
        .
      </p>
    </section>
  );
}

function Cell({ event, fallback }: { event?: SessionEvent; fallback: string }) {
  if (!event) return <td className="px-2 py-2.5 text-white/85 sm:px-3">{fallback}</td>;
  return (
    <td className={`px-2 py-2.5 sm:px-3 ${event.active ? "text-signal" : "text-white/85"}`}>
      {formatRange(event.start, event.end)}
      {event.active && <span className="sr-only"> — идёт сейчас</span>}
    </td>
  );
}

function headline(s: ReturnType<typeof getSessionStatus>) {
  const acc = s.session.nameAcc;
  if (s.phase === "apply") return `Идёт приём заявлений на ${acc} сессию · осталось ${pluralDays(s.daysLeft)}`;
  if (s.phase === "test") return `Идёт ${s.session.name.toLowerCase()} сессия · до конца ${pluralDays(s.daysLeft)}`;
  return s.nextKind === "apply"
    ? `Приём на ${acc} сессию откроется через ${pluralDays(s.daysLeft)}`
    : `${capitalize(s.session.name)} сессия начнётся через ${pluralDays(s.daysLeft)}`;
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];

function fixedRange(from: [number, number], to: [number, number]) {
  if (from[0] === to[0]) return `${from[1]}–${to[1]} ${MONTHS[to[0] - 1]}`;
  return `${from[1]} ${MONTHS[from[0] - 1]} – ${to[1]} ${MONTHS[to[0] - 1]}`;
}
