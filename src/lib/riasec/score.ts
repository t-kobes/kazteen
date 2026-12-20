import { ITEMS, type Answer } from "./items";
import { SCALE_ORDER, type Scale } from "./scales";

export type Profile = Record<Scale, number>;

export function isComplete(answers: Partial<Record<number, Answer>>): boolean {
  return ITEMS.every((item) => answers[item.id] !== undefined);
}

/** Баллы по шкалам 0–100: 6 ответов от 1 до 5 переводятся из диапазона 6–30. */
export function scoreAnswers(answers: Partial<Record<number, Answer>>): Profile {
  const sums = Object.fromEntries(SCALE_ORDER.map((s) => [s, 0])) as Profile;
  const counts = Object.fromEntries(SCALE_ORDER.map((s) => [s, 0])) as Profile;
  for (const item of ITEMS) {
    const a = answers[item.id];
    if (a === undefined) continue;
    sums[item.scale] += a;
    counts[item.scale] += 1;
  }
  return Object.fromEntries(
    SCALE_ORDER.map((s) => {
      const n = counts[s];
      if (n === 0) return [s, 0];
      return [s, Math.round(((sums[s] - n) / (4 * n)) * 100)];
    }),
  ) as Profile;
}

/** Профиль в ссылке: «R.I.A.S.E.C» — шесть целых 0–100 через точку. */
export function encodeProfile(p: Profile): string {
  return SCALE_ORDER.map((s) => p[s]).join(".");
}

export function decodeProfile(raw: string | null | undefined): Profile | null {
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 6) return null;
  const nums = parts.map((x) => (/^\d{1,3}$/.test(x) ? Number(x) : Number.NaN));
  if (nums.some((n) => Number.isNaN(n) || n < 0 || n > 100)) return null;
  return Object.fromEntries(SCALE_ORDER.map((s, i) => [s, nums[i]])) as Profile;
}

/** Две ведущие шкалы — «код» профиля, например «ИП» (Исследователь + Практик). */
export function topScales(p: Profile, n = 2): Scale[] {
  return [...SCALE_ORDER].sort((a, b) => p[b] - p[a]).slice(0, n);
}
