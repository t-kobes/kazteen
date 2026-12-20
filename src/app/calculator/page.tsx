import type { Metadata } from "next";
import { Suspense } from "react";
import { ScoreCalculator } from "@/components/calculator/ScoreCalculator";

export const metadata: Metadata = {
  title: "Калькулятор баллов ЕНТ",
  description: "Проверь минимум по каждому предмету ЕНТ и узнай, до каких пороговых баллов ты дотягиваешь: 50, 65, 70, 75.",
};

export default function CalculatorPage() {
  return (
    <Suspense>
      <ScoreCalculator />
    </Suspense>
  );
}
