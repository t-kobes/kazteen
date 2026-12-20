import { z } from "zod";
import { LINE_IDS } from "./context";

export const QuestionnaireSchema = z.object({
  grade: z.enum(["8", "9", "10", "11", "college"]),
  city: z.string().trim().max(60).default(""),
  strong: z.array(z.string().max(40)).max(6).default([]),
  weak: z.array(z.string().max(40)).max(6).default([]),
  mockScore: z.number().int().min(0).max(140).nullable().default(null),
  pair: z.enum([...LINE_IDS, "unknown"]).default("unknown"),
  relocate: z.enum(["yes", "no", "maybe"]).default("maybe"),
  paid: z.enum(["yes", "no", "maybe"]).default("maybe"),
  dream: z.string().trim().max(240).default(""),
});

export type Questionnaire = z.infer<typeof QuestionnaireSchema>;

export const AnalysisSchema = z.object({
  summary: z.string().describe("2–3 предложения на «ты»: что за человек по интересам. Без воды и комплиментов."),
  directions: z
    .array(
      z.object({
        title: z.string().describe("Направление, например «Информационная безопасность»"),
        line: z.enum(LINE_IDS).describe("id профильной пары из справки"),
        why: z.string().describe("Почему подходит: опирайся на шкалы и анкету, 1–2 предложения"),
        specialties: z.array(z.string()).describe("2–4 примера программ или профессий"),
        watchOut: z.string().describe("Что учесть: порог, конкуренция, переезд, платное — честно"),
      }),
    )
    .describe("3 направления, от самого подходящего"),
  pairAdvice: z.string().describe("Какую пару выбрать и почему; если пара уже выбрана — подтверди или предупреди"),
  scoreTarget: z.string().describe("К какому баллу стремиться и почему, только по порогам из справки; проходные не выдумывай"),
  nextSteps: z
    .array(z.object({ title: z.string(), when: z.string().describe("Срок: месяц или окно ЕНТ"), detail: z.string() }))
    .describe("3–5 конкретных шагов с датами от сегодняшнего дня"),
  askMentor: z.array(z.string()).describe("2–3 вопроса, которые стоит задать наставнику дальше"),
});

export type Analysis = z.infer<typeof AnalysisSchema>;
