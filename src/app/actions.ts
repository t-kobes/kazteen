"use server";

import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, hasDatabase } from "@/lib/db";
import { planItems, results, schoolLeads } from "@/lib/db/schema";
import { getSession } from "@/lib/auth";
import { decodeProfile } from "@/lib/riasec/score";

type Result = { ok: true } | { ok: false; error: string };

async function requireUser() {
  if (!hasDatabase()) return null;
  const s = await getSession();
  return s?.user ?? null;
}

export async function saveResult(code: string): Promise<Result> {
  const user = await requireUser();
  if (!user) return { ok: false, error: "Войди, чтобы сохранить маршрут." };
  if (!decodeProfile(code)) return { ok: false, error: "Результат повреждён." };
  const [last] = await db.select().from(results).where(eq(results.userId, user.id)).orderBy(desc(results.createdAt)).limit(1);
  if (last?.code !== code) await db.insert(results).values({ userId: user.id, code });
  revalidatePath("/plan");
  return { ok: true };
}

const StepsSchema = z
  .array(z.object({ title: z.string().min(1).max(160), detail: z.string().max(600).optional(), dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional() }))
  .min(1)
  .max(8);

export async function addPlanItems(input: unknown, source: "user" | "ai" = "user"): Promise<Result> {
  const user = await requireUser();
  if (!user) return { ok: false, error: "Войди, чтобы вести план." };
  const parsed = StepsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Проверь название и дату." };
  await db.insert(planItems).values(
    parsed.data.map((s) => ({ userId: user.id, title: s.title, detail: s.detail ?? null, dueDate: s.dueDate ?? null, source })),
  );
  revalidatePath("/plan");
  return { ok: true };
}

export async function togglePlanItem(id: string, done: boolean): Promise<Result> {
  const user = await requireUser();
  if (!user) return { ok: false, error: "Сессия истекла, войди снова." };
  await db.update(planItems).set({ done }).where(and(eq(planItems.id, id), eq(planItems.userId, user.id)));
  revalidatePath("/plan");
  return { ok: true };
}

export async function deletePlanItem(id: string): Promise<Result> {
  const user = await requireUser();
  if (!user) return { ok: false, error: "Сессия истекла, войди снова." };
  await db.delete(planItems).where(and(eq(planItems.id, id), eq(planItems.userId, user.id)));
  revalidatePath("/plan");
  return { ok: true };
}

const LeadSchema = z.object({
  name: z.string().trim().min(2, "Как к вам обращаться?").max(80),
  role: z.string().trim().min(2, "Укажите должность").max(80),
  school: z.string().trim().min(2, "Укажите школу").max(160),
  city: z.string().trim().min(2, "Укажите город").max(80),
  contact: z.string().trim().min(5, "Оставьте телефон, e-mail или Telegram").max(120),
  students: z.coerce.number().int().min(1).max(5000).optional().or(z.literal("").transform(() => undefined)),
  comment: z.string().trim().max(1000).optional(),
});

export type LeadState = { ok: boolean; error?: string; fields?: Record<string, string>; values?: Record<string, string> } | null;

export async function submitSchoolLead(_prev: LeadState, form: FormData): Promise<LeadState> {
  if (form.get("website")) return { ok: true }; // ловушка для ботов
  const raw = Object.fromEntries(form) as Record<string, string>;
  const values = Object.fromEntries(Object.entries(raw).filter(([k]) => k !== "website" && !k.startsWith("$")).map(([k, v]) => [k, String(v).slice(0, 1000)]));
  const parsed = LeadSchema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    return { ok: false, error: "Проверьте поля формы.", fields, values };
  }
  if (!hasDatabase()) return { ok: false, error: "Приём заявок временно недоступен. Напишите нам в Telegram.", values };
  const { students, ...rest } = parsed.data;
  await db.insert(schoolLeads).values({ ...rest, students: students ?? null, comment: rest.comment || null });
  return { ok: true };
}
