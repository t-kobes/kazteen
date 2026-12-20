import { describe, expect, it } from "vitest";
import { getSessionStatus, upcomingEvents } from "./calendar";

// Время Алматы — UTC+5, без перехода на летнее.
const almaty = (iso: string) => new Date(`${iso}+05:00`);

describe("getSessionStatus", () => {
  it("20 декабря идёт приём заявлений на январскую сессию", () => {
    const s = getSessionStatus(almaty("2026-12-20T12:00:00"));
    expect(s.phase).toBe("apply");
    expect(s.session.id).toBe("january");
    expect(s.end.toISOString()).toBe(almaty("2026-12-30T23:59:59.999").toISOString());
  });

  it("31 декабря — пауза, дальше тестирование январской сессии с 10 января", () => {
    const s = getSessionStatus(almaty("2026-12-31T10:00:00"));
    expect(s.phase).toBe("idle");
    expect(s.session.id).toBe("january");
    expect(s.nextKind).toBe("test");
    expect(s.start.toISOString()).toBe(almaty("2027-01-10T00:00:00").toISOString());
  });

  it("25 апреля в 23:59 приём на основную сессию ещё открыт", () => {
    const s = getSessionStatus(almaty("2027-04-25T23:59:00"));
    expect(s.phase).toBe("apply");
    expect(s.session.id).toBe("main");
  });

  it("26 апреля в 00:00 приём закрыт, впереди тестирование основной сессии", () => {
    const s = getSessionStatus(almaty("2027-04-26T00:00:00"));
    expect(s.phase).toBe("idle");
    expect(s.session.id).toBe("main");
    expect(s.nextKind).toBe("test");
  });

  it("10 июля — последний день основного тестирования", () => {
    const s = getSessionStatus(almaty("2027-07-10T18:00:00"));
    expect(s.phase).toBe("test");
    expect(s.session.id).toBe("main");
  });

  it("не зависит от часового пояса сервера: 19 декабря 23:30 по Алматы — ещё пауза", () => {
    // 19.12 23:30 Алматы = 19.12 18:30 UTC
    const s = getSessionStatus(new Date("2026-12-19T18:30:00Z"));
    expect(s.phase).toBe("idle");
    expect(s.session.id).toBe("january");
    expect(s.nextKind).toBe("apply");
  });

  it("считает дни до конца окна", () => {
    const s = getSessionStatus(almaty("2026-12-20T12:00:00"));
    expect(s.daysLeft).toBe(11);
  });
});

describe("upcomingEvents", () => {
  it("возвращает текущее окно первым и дальше по порядку", () => {
    const ev = upcomingEvents(almaty("2026-12-20T12:00:00"), 4);
    expect(ev.map((e) => `${e.session.id}:${e.kind}`)).toEqual([
      "january:apply",
      "january:test",
      "march:apply",
      "march:test",
    ]);
    expect(ev[0].active).toBe(true);
    expect(ev[1].active).toBe(false);
  });
});
