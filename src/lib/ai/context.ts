import { LINES, LINE_BY_ID, type LineId } from "@/lib/ent/lines";
import { CHECKED_AT, ENT_FORMAT, KEY_RULES, PAID_TEST_FEE_KZT, SESSIONS, THRESHOLDS } from "@/lib/ent/rules";
import { formatRange, getSessionStatus, upcomingEvents } from "@/lib/ent/calendar";
import { SCALES, SCALE_ORDER } from "@/lib/riasec/scales";
import type { Profile } from "@/lib/riasec/score";
import type { LineMatch } from "@/lib/riasec/match";

/** Сжатая справка о ЕНТ для модели: только проверенные факты с датой проверки. */
export function entFacts(now = new Date()): string {
  const status = getSessionStatus(now);
  const events = upcomingEvents(now, 4)
    .map((e) => `- ${e.session.name} сессия: ${e.kind === "apply" ? "приём заявлений" : "тестирование"} ${formatRange(e.start, e.end)}${e.active ? " (идёт сейчас)" : ""}`)
    .join("\n");
  return [
    `Справка KTC по ЕНТ (сверено ${CHECKED_AT}; сегодня ${now.toISOString().slice(0, 10)}, Алматы UTC+5).`,
    `Формат: ${ENT_FORMAT.fields.map((f) => `${f.label} — ${f.tasks} заданий, максимум ${f.max}, минимум ${f.min}`).join("; ")}. Всего ${ENT_FORMAT.totalMax} баллов, ${ENT_FORMAT.minutes} минут.`,
    `Минимальные общие пороги (полный срок обучения): ${THRESHOLDS.map((t) => `${t.label} — ${t.min}`).join("; ")}. Порог — допуск к конкурсу, а не гарантия гранта.`,
    `Сессии по правилам: ${SESSIONS.map((s) => `${s.name} — ${s.purpose.toLowerCase()}`).join("; ")}. Платное тестирование — ${PAID_TEST_FEE_KZT} ₸.`,
    `Ближайшие окна:\n${events}\nСтатус сейчас: ${status.phase === "idle" ? "между окнами" : status.phase === "apply" ? "идёт приём заявлений" : "идёт тестирование"} (${status.session.name.toLowerCase()} сессия).`,
    `Правила: ${KEY_RULES.join(" ")}`,
    `Профильные пары (линии KTC) и направления:\n${LINES.map((l) => `- ${l.code} ${l.name}: ${l.stations.map((s) => s.name).join(", ")}${l.verified.length ? `. Сверенные группы НЦТ: ${l.verified.map((v) => `${v.code} «${v.name}»`).join(", ")}` : ""}${l.note ? `. ${l.note}` : ""}`).join("\n")}`,
    `Коды групп образовательных программ, кроме перечисленных как сверенные, не называй — предложи проверить в перечне НЦТ (testcenter.kz). Проходные баллы на грант по вузам меняются каждый год: без источника их не называй.`,
  ].join("\n\n");
}

export function profileFacts(profile: Profile, matches: LineMatch[]): string {
  return [
    `Профиль интересов (тест RIASEC, 0–100): ${SCALE_ORDER.map((s) => `${SCALES[s].name} ${profile[s]}`).join(", ")}.`,
    `Лучшие совпадения с линиями: ${matches.map((m) => `${LINE_BY_ID[m.line].code} ${LINE_BY_ID[m.line].name} — ${m.fit}% (тянут: ${m.why.map((s) => SCALES[s].name).join(", ")})`).join("; ")}.`,
  ].join("\n");
}

export const LINE_IDS = LINES.map((l) => l.id) as [LineId, ...LineId[]];

export const SAFETY = `Пол собеседника неизвестен: не угадывай его и избегай форм с родом («назвал/назвала», «готов/готова») — перефразируй нейтрально («у тебя в слабых — биология»). Ты разговариваешь с подростком 14–17 лет. Если в сообщении есть признаки беды (мысли о самоповреждении или суициде, насилие, сильный страх или отчаяние), остановись и бережно скажи: позвонить на бесплатный Национальный телефон доверия для детей и молодёжи 150 (круглосуточно) и рассказать взрослому, которому доверяешь. При угрозе жизни — 112. Не ставь диагнозов, не давай медицинских и юридических заключений. Не проси и не сохраняй персональные данные: ИИН, адрес, телефон.`;
