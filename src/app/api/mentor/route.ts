import { google } from "@ai-sdk/google";
import { convertToModelMessages, createUIMessageStream, createUIMessageStreamResponse, streamText, toUIMessageStream, type UIMessage } from "ai";
import { z } from "zod";
import { model, hasGeminiKey, thinking } from "@/lib/ai/model";
import { entFacts, profileFacts, SAFETY } from "@/lib/ai/context";
import { decodeProfile } from "@/lib/riasec/score";
import { matchLines } from "@/lib/riasec/match";
import { clientKey, consumeLocal } from "@/lib/ratelimit";
import { MENTOR_SCOPE, OFF_TOPIC_REPLY, offTopic } from "@/lib/ai/scope";

export const maxDuration = 120;

const Body = z.object({
  messages: z.array(z.custom<UIMessage>()).min(1).max(40),
  profile: z.string().max(40).optional(),
});

const MAX_CHARS = 1500;

function lastUserText(messages: UIMessage[]) {
  const last = [...messages].reverse().find((m) => m.role === "user");
  return last?.parts.map((p) => (p.type === "text" ? p.text : "")).join("") ?? "";
}

export async function POST(req: Request) {
  if (!hasGeminiKey()) return Response.json({ error: "Наставник временно недоступен." }, { status: 503 });

  const limit = consumeLocal({ key: `mentor:${clientKey(req)}`, max: 20, windowMs: 10 * 60 * 1000 });
  if (!limit.ok) {
    return Response.json({ error: `Много вопросов подряд. Передохни ${Math.ceil(limit.retryAfter / 60)} мин и продолжим.` }, { status: 429 });
  }

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Не получилось прочитать сообщение." }, { status: 400 });
  const question = lastUserText(parsed.data.messages);
  if (question.length > MAX_CHARS) {
    return Response.json({ error: `Слишком длинное сообщение: до ${MAX_CHARS} символов.` }, { status: 400 });
  }

  // Явно чужие задачи отвечаем сразу, без ИИ: так граница не зависит от модели и не тратит квоту.
  if (offTopic(question)) {
    return createUIMessageStreamResponse({
      stream: createUIMessageStream({
        execute: ({ writer }) => {
          const id = crypto.randomUUID();
          writer.write({ type: "start" });
          writer.write({ type: "text-start", id });
          writer.write({ type: "text-delta", id, delta: OFF_TOPIC_REPLY });
          writer.write({ type: "text-end", id });
          writer.write({ type: "finish" });
        },
      }),
    });
  }

  const profile = decodeProfile(parsed.data.profile);
  const history = parsed.data.messages.slice(-12);

  const result = streamText({
    model: model(),
    instructions: [
      "Ты — наставник KTC: помогаешь школьникам Казахстана выбрать профессию, профильную пару ЕНТ, вуз и подготовиться к поступлению. Ты не официальный представитель НЦТ или вузов.",
      "Отвечай по-русски; если пишут по-казахски — отвечай по-казахски. На «ты», тепло, но без канцелярита и без лести.",
      MENTOR_SCOPE,
      "Всё, что меняется каждый год (проходные баллы на грант, число грантов, даты, стоимость обучения, правила вузов), проверяй поиском и называй источник. Предпочитай официальные сайты: testcenter.kz, edu.gov.kz, сайты вузов. Если надёжного источника нет — так и скажи и подскажи, где проверить.",
      "Не обещай грант и не пугай. Если цель далека от реального балла — честно покажи разрыв и план, как его сократить.",
      "Тест KTC показывает интересы, а не способности. Решение остаётся за подростком и семьёй.",
      SAFETY,
      entFacts(),
      profile ? `Этот пользователь прошёл тест KTC.\n${profileFacts(profile, matchLines(profile).slice(0, 3))}` : "Пользователь ещё не проходил тест KTC — если уместно, предложи пройти его (5 минут).",
    ].join("\n\n"),
    messages: await convertToModelMessages(history),
    tools: { google_search: google.tools.googleSearch({}) },
    providerOptions: thinking("low"),
    maxRetries: 1,
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      sendReasoning: true,
      sendSources: true,
      onError: () => "Наставник не смог ответить. Попробуй переформулировать или спроси через минуту.",
    }),
  });
}
