import type { Metadata } from "next";
import { Suspense } from "react";
import { MentorChat } from "@/components/ai/MentorChat";

export const metadata: Metadata = {
  title: "ИИ-наставник",
  description: "Задай вопрос о профильных парах, вузах, грантах и сроках ЕНТ. Наставник на Gemini ищет свежие данные и показывает источники.",
};

export default function MentorPage() {
  return (
    <Suspense>
      <MentorChat />
    </Suspense>
  );
}
