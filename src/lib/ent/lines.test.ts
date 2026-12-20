import { describe, expect, it } from "vitest";
import { LINES, LINE_BY_ID } from "./lines";

describe("LINES", () => {
  it("13 линий с уникальными id и кодами", () => {
    expect(LINES).toHaveLength(13);
    expect(new Set(LINES.map((l) => l.id)).size).toBe(13);
    expect(new Set(LINES.map((l) => l.code)).size).toBe(13);
  });
  it("сверенные группы НЦТ стоят на своих линиях", () => {
    const where = (code: string) => LINES.find((l) => l.verified.some((v) => v.code === code))?.id;
    expect(where("B041")).toBe("bg");
    expect(where("B044")).toBe("mg");
    expect(where("B049")).toBe("ip");
    expect(where("B057")).toBe("mi");
    expect(where("B062")).toBe("mf");
  });
  it("пересадки ссылаются на существующие линии со станцией того же id", () => {
    for (const line of LINES) {
      for (const st of line.stations) {
        for (const other of st.interchange ?? []) {
          expect(LINE_BY_ID[other].stations.some((s) => s.id === st.id)).toBe(true);
        }
      }
    }
  });
});
