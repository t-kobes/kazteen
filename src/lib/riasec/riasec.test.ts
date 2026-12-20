import { describe, expect, it } from "vitest";
import { ITEMS, type Answer } from "./items";
import { decodeProfile, encodeProfile, scoreAnswers, isComplete } from "./score";
import { matchLines } from "./match";
import { LINES } from "@/lib/ent/lines";
import type { Scale } from "./scales";

function answersWith(high: Scale[], hi: Answer = 5, lo: Answer = 1) {
  return Object.fromEntries(ITEMS.map((it) => [it.id, high.includes(it.scale) ? hi : lo])) as Record<number, Answer>;
}

describe("ITEMS", () => {
  it("36 утверждений, по 6 на шкалу, id по порядку", () => {
    expect(ITEMS).toHaveLength(36);
    for (const s of ["R", "I", "A", "S", "E", "C"]) {
      expect(ITEMS.filter((i) => i.scale === s)).toHaveLength(6);
    }
    expect(ITEMS.map((i) => i.id)).toEqual(Array.from({ length: 36 }, (_, i) => i + 1));
  });
});

describe("scoreAnswers", () => {
  it("все пятёрки на R — R=100, остальные 0", () => {
    const p = scoreAnswers(answersWith(["R"]));
    expect(p.R).toBe(100);
    expect(p.I).toBe(0);
  });
  it("все тройки — 50 по всем шкалам", () => {
    const p = scoreAnswers(answersWith([], 3, 3));
    expect(Object.values(p).every((v) => v === 50)).toBe(true);
  });
  it("isComplete требует все 36 ответов", () => {
    const a = answersWith(["R"]);
    expect(isComplete(a)).toBe(true);
    delete a[17];
    expect(isComplete(a)).toBe(false);
  });
});

describe("encode/decode", () => {
  it("туда и обратно", () => {
    const p = { R: 10, I: 90, A: 45, S: 0, E: 100, C: 33 };
    expect(decodeProfile(encodeProfile(p))).toEqual(p);
  });
  it.each(["", "1.2.3", "10.90.45.0.100.333", "a.b.c.d.e.f", "10.90.45.0.100", "-1.2.3.4.5.6"])(
    "битая строка %j → null",
    (s) => expect(decodeProfile(s)).toBeNull(),
  );
});

describe("matchLines", () => {
  it("Исследователь + Практик → в тройке МФ, МИ, ХФ", () => {
    const top = matchLines(scoreAnswers(answersWith(["I", "R"]))).slice(0, 3).map((m) => m.line);
    expect(top).toEqual(expect.arrayContaining(["mf", "mi", "hf"]));
  });
  it("Творец + Помощник → в пятёрке ҚӘ, РЛ, ТЭ, ЯИ", () => {
    const top = matchLines(scoreAnswers(answersWith(["A", "S"]))).slice(0, 5).map((m) => m.line);
    expect(top).toEqual(expect.arrayContaining(["kl", "rl", "te", "yai"]));
  });
  it("Лидер + Организатор → первая линия МГ", () => {
    expect(matchLines(scoreAnswers(answersWith(["E", "C"])))[0].line).toBe("mg");
  });
  it("возвращает все линии, fit 0–100, why из шкал линии", () => {
    const m = matchLines({ R: 70, I: 60, A: 20, S: 40, E: 30, C: 50 });
    expect(m).toHaveLength(LINES.length);
    for (const x of m) {
      expect(x.fit).toBeGreaterThanOrEqual(0);
      expect(x.fit).toBeLessThanOrEqual(100);
      expect(x.why.length).toBeGreaterThan(0);
    }
  });
});
