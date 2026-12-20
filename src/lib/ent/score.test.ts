import { describe, expect, it } from "vitest";
import { evaluateScore } from "./score";

const full = { history: 15, math: 7, reading: 7, p1: 20, p2: 15 }; // 64

describe("evaluateScore", () => {
  it("64 балла: не хватает 1 до национальных вузов, проходит в остальные", () => {
    const r = evaluateScore(full);
    expect(r.total).toBe(64);
    expect(r.complete).toBe(true);
    const national = r.categories.find((c) => c.id === "national")!;
    expect(national.status).toBe("fail");
    expect(national.gap).toBe(1);
    expect(r.categories.find((c) => c.id === "other")!.status).toBe("pass");
  });

  it("чтение ниже минимума блокирует все категории и называет предмет", () => {
    const r = evaluateScore({ ...full, reading: 2 });
    const reading = r.fields.find((f) => f.key === "reading")!;
    expect(reading.status).toBe("below");
    expect(reading.margin).toBe(-1);
    expect(r.allMinimumsMet).toBe(false);
    expect(r.categories.every((c) => c.status === "blocked")).toBe(true);
    expect(r.blockedBy).toEqual(["Грамотность чтения"]);
  });

  it("значение выше максимума обрезается и даёт ошибку", () => {
    const r = evaluateScore({ ...full, history: 55 });
    const f = r.fields.find((x) => x.key === "history")!;
    expect(f.value).toBe(20);
    expect(f.error).toMatch(/20/);
    expect(r.total).toBeLessThanOrEqual(140);
  });

  it("отрицательное и дробное приводятся к допустимому целому", () => {
    const r = evaluateScore({ ...full, math: -3, p1: 20.6 });
    expect(r.fields.find((x) => x.key === "math")!.value).toBe(0);
    expect(r.fields.find((x) => x.key === "p1")!.value).toBe(21);
  });

  it("пустые и NaN поля — неполный ввод, категории не считаются", () => {
    const r = evaluateScore({ history: 10, math: Number.NaN, reading: null });
    expect(r.complete).toBe(false);
    expect(r.fields.find((x) => x.key === "math")!.status).toBe("empty");
    expect(r.categories.every((c) => c.status === "incomplete")).toBe(true);
    expect(r.total).toBe(10);
  });

  it("максимум 140 проходит всё", () => {
    const r = evaluateScore({ history: 20, math: 10, reading: 10, p1: 50, p2: 50 });
    expect(r.total).toBe(140);
    expect(r.categories.every((c) => c.status === "pass")).toBe(true);
  });
});
