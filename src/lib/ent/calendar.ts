import { SESSIONS, type Session } from "./rules";

/** Казахстан с 2024 года живёт в едином поясе UTC+5 без летнего времени. */
const OFFSET_MS = 5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type WindowKind = "apply" | "test";
export type Phase = WindowKind | "idle";

export interface SessionEvent {
  session: Session;
  kind: WindowKind;
  start: Date;
  end: Date;
  active: boolean;
}

export interface SessionStatus {
  phase: Phase;
  session: Session;
  /** Для apply/test — текущее окно; для idle — ближайшее следующее окно. */
  start: Date;
  end: Date;
  nextKind: WindowKind;
  /** apply/test — дней до конца окна; idle — дней до начала следующего. */
  daysLeft: number;
}

function almatyStart(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month - 1, day) - OFFSET_MS);
}

function almatyEnd(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month - 1, day + 1) - OFFSET_MS - 1);
}

function almatyYear(now: Date): number {
  return new Date(now.getTime() + OFFSET_MS).getUTCFullYear();
}

/** Все окна сессий, у которых тестирование проходит в году `examYear`. */
function eventsForExamYear(examYear: number): Omit<SessionEvent, "active">[] {
  return SESSIONS.flatMap((session) => {
    const applyYear = session.apply.prevYear ? examYear - 1 : examYear;
    return [
      {
        session,
        kind: "apply" as const,
        start: almatyStart(applyYear, ...session.apply.from),
        end: almatyEnd(applyYear, ...session.apply.to),
      },
      {
        session,
        kind: "test" as const,
        start: almatyStart(examYear, ...session.test.from),
        end: almatyEnd(examYear, ...session.test.to),
      },
    ];
  });
}

function timeline(now: Date): Omit<SessionEvent, "active">[] {
  const y = almatyYear(now);
  return [y - 1, y, y + 1, y + 2]
    .flatMap(eventsForExamYear)
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

/** Ближайшие окна, начиная с текущего (если оно идёт). */
export function upcomingEvents(now: Date, count: number): SessionEvent[] {
  const t = now.getTime();
  return timeline(now)
    .filter((e) => e.end.getTime() >= t)
    .slice(0, count)
    .map((e) => ({ ...e, active: e.start.getTime() <= t }));
}

export function getSessionStatus(now: Date): SessionStatus {
  const [first] = upcomingEvents(now, 1);
  const t = now.getTime();
  if (first.active) {
    return {
      phase: first.kind,
      session: first.session,
      start: first.start,
      end: first.end,
      nextKind: first.kind,
      daysLeft: Math.ceil((first.end.getTime() - t) / DAY_MS),
    };
  }
  return {
    phase: "idle",
    session: first.session,
    start: first.start,
    end: first.end,
    nextKind: first.kind,
    daysLeft: Math.ceil((first.start.getTime() - t) / DAY_MS),
  };
}

const MONTHS_GEN = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
];

/** «20 декабря» в поясе Алматы. */
export function formatAlmatyDay(d: Date): string {
  const local = new Date(d.getTime() + OFFSET_MS);
  return `${local.getUTCDate()} ${MONTHS_GEN[local.getUTCMonth()]}`;
}

/** «20–30 декабря» или «10 мая – 10 июля». */
export function formatRange(start: Date, end: Date): string {
  const a = new Date(start.getTime() + OFFSET_MS);
  const b = new Date(end.getTime() + OFFSET_MS);
  if (a.getUTCMonth() === b.getUTCMonth()) {
    return `${a.getUTCDate()}–${b.getUTCDate()} ${MONTHS_GEN[b.getUTCMonth()]}`;
  }
  return `${formatAlmatyDay(start)} – ${formatAlmatyDay(end)}`;
}

export function pluralDays(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} день`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} дня`;
  return `${n} дней`;
}
