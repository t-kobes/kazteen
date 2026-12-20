"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CalendarPlus, Check } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { addPlanItems } from "@/app/actions";

type Step = { title?: string; when?: string; detail?: string };

export function StepsToPlan({ steps }: { steps: Step[] }) {
  const { data: session } = authClient.useSession();
  const [done, setDone] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const clean = steps.filter((s): s is Required<Pick<Step, "title">> & Step => Boolean(s.title));

  if (!session) {
    return (
      <p className="mt-8">
        <Link href="/login?next=/plan" className="signage inline-flex items-center gap-2 text-[1.1rem] underline decoration-2 underline-offset-4">
          <CalendarPlus className="h-5 w-5" aria-hidden="true" /> Войти и перенести шаги в план
        </Link>
      </p>
    );
  }
  return (
    <p className="mt-8">
      <button
        type="button"
        disabled={pending || done === "ok"}
        onClick={() =>
          start(async () => {
            const res = await addPlanItems(
              clean.map((s) => ({ title: s.title!, detail: [s.when, s.detail].filter(Boolean).join(" · ").slice(0, 600) })),
              "ai",
            );
            setDone(res.ok ? "ok" : res.error);
          })
        }
        className="signage inline-flex items-center gap-2 text-[1.1rem] underline decoration-2 underline-offset-4 disabled:no-underline"
      >
        {done === "ok" ? <Check className="h-5 w-5" aria-hidden="true" /> : <CalendarPlus className="h-5 w-5" aria-hidden="true" />}
        {done === "ok" ? "Шаги в плане" : done ?? (pending ? "Переносим…" : "Перенести шаги в мой план")}
      </button>
      {done === "ok" && (
        <Link href="/plan" className="signage ml-4 text-[1.1rem] text-ink-3 underline underline-offset-4">
          Открыть план
        </Link>
      )}
    </p>
  );
}
