import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultView } from "@/components/result/ResultView";

export const metadata: Metadata = {
  title: "Твой маршрут",
  description: "Профиль интересов и профильные пары ЕНТ, которые ему подходят.",
  robots: { index: false },
};

export default function ResultPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1240px] px-5 py-20 text-ink-3 md:px-8">Строим маршрут…</div>}>
      <ResultView />
    </Suspense>
  );
}
