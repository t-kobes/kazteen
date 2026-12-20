import { LINES, type LineId } from "@/lib/ent/lines";
import type { Profile } from "./score";
import type { Scale } from "./scales";

export interface LineMatch {
  line: LineId;
  /** 0–100: взвешенное среднее профиля по шкалам, важным для линии. */
  fit: number;
  /** Шкалы, которые сильнее всего тянут к этой линии. */
  why: Scale[];
}

export function matchLines(profile: Profile): LineMatch[] {
  return LINES.map((line) => {
    const entries = Object.entries(line.affinity) as [Scale, number][];
    const weight = entries.reduce((s, [, w]) => s + w, 0);
    const fit = Math.round(entries.reduce((s, [k, w]) => s + w * profile[k], 0) / weight);
    const why = entries
      .filter(([, w]) => w >= 0.5)
      .sort((a, b) => b[1] * profile[b[0]] - a[1] * profile[a[0]])
      .slice(0, 2)
      .map(([k]) => k);
    return { line: line.id, fit, why };
  }).sort((a, b) => b.fit - a.fit);
}
