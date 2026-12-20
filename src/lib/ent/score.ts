import { ENT_FORMAT, THRESHOLDS, type FieldKey, type ThresholdId } from "./rules";

export type ScoreInput = Partial<Record<FieldKey, number | null | undefined>>;

export interface FieldResult {
  key: FieldKey;
  label: string;
  short: string;
  value: number | null;
  max: number;
  min: number;
  status: "empty" | "below" | "ok";
  /** Запас до минимума: отрицательный — сколько не хватает. */
  margin: number | null;
  error?: string;
}

export interface CategoryResult {
  id: ThresholdId;
  label: string;
  hint: string;
  threshold: number;
  status: "pass" | "fail" | "blocked" | "incomplete";
  /** Сколько баллов не хватает до порога (0, если проходит). */
  gap: number;
}

export interface ScoreResult {
  total: number;
  totalMax: number;
  complete: boolean;
  allMinimumsMet: boolean;
  blockedBy: string[];
  fields: FieldResult[];
  categories: CategoryResult[];
}

function normalize(raw: number | null | undefined, max: number): { value: number | null; error?: string } {
  if (raw === null || raw === undefined || Number.isNaN(raw)) return { value: null };
  let value = Math.round(raw);
  let error: string | undefined;
  if (value !== raw) error = "Баллы ЕНТ — целые числа";
  if (value < 0) {
    value = 0;
    error = "Баллы не бывают отрицательными";
  }
  if (value > max) {
    value = max;
    error = `Максимум по этому предмету — ${max}`;
  }
  return { value, error };
}

export function evaluateScore(input: ScoreInput): ScoreResult {
  const fields: FieldResult[] = ENT_FORMAT.fields.map((f) => {
    const { value, error } = normalize(input[f.key], f.max);
    const status = value === null ? "empty" : value < f.min ? "below" : "ok";
    return {
      key: f.key,
      label: f.label,
      short: f.short,
      value,
      max: f.max,
      min: f.min,
      status,
      margin: value === null ? null : value - f.min,
      error,
    };
  });

  const total = fields.reduce((sum, f) => sum + (f.value ?? 0), 0);
  const complete = fields.every((f) => f.value !== null);
  const below = fields.filter((f) => f.status === "below");
  const allMinimumsMet = complete && below.length === 0;

  const categories: CategoryResult[] = THRESHOLDS.map((t) => {
    const status: CategoryResult["status"] = !complete
      ? "incomplete"
      : below.length > 0
        ? "blocked"
        : total >= t.min
          ? "pass"
          : "fail";
    return {
      id: t.id,
      label: t.label,
      hint: t.hint,
      threshold: t.min,
      status,
      gap: Math.max(0, t.min - total),
    };
  });

  return {
    total,
    totalMax: ENT_FORMAT.totalMax,
    complete,
    allMinimumsMet,
    blockedBy: below.map((f) => f.label),
    fields,
    categories,
  };
}
