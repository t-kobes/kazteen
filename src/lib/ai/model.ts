import "server-only";
import { google, type GoogleLanguageModelOptions } from "@ai-sdk/google";

/** Модель задаётся переменной окружения, чтобы менять её без релиза. */
export const MODEL_ID = process.env.GEMINI_MODEL ?? "gemini-3.5-flash";

export function hasGeminiKey() {
  return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
}

export const model = () => google(MODEL_ID);

export function thinking(level: "low" | "medium" | "high"): { google: GoogleLanguageModelOptions } {
  return {
    google: {
      thinkingConfig: { thinkingLevel: level, includeThoughts: true },
    },
  };
}
