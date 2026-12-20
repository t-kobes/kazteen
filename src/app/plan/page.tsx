import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { asc, desc, eq } from "drizzle-orm";
import { ArrowRight } from "lucide-react";
import { db, hasDatabase } from "@/lib/db";
import { planItems, results } from "@/lib/db/schema";
import { getSession } from "@/lib/auth";
import { upcomingEvents } from "@/lib/ent/calendar";
import { decodeProfile, topScales } from "@/lib/riasec/score";
import { matchLines } from "@/lib/riasec/match";
import { SCALES } from "@/lib/riasec/scales";
import { LineBullet } from "@/components/metro/LineBullet";
import { ButtonLink } from "@/components/ui/Button";
import { PlanTimeline, type TimelineStop } from "@/components/plan/PlanTimeline";
import { SignOut } from "@/components/auth/SignOut";

export const metadata: Metadata = { title: "Мой план", robots: { index: false } };

export default function PlanPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 pt-10 md:px-8 md:pt-14">
      <Suspense fallback={<p className="text-ink-3">Загружаем план…</p>}>
        <Plan />
      </Suspense>
    </div>
  );
}

async function Plan() {
  if (!hasDatabase()) {
    return (
      <div className="max-w-[40rem]">
        <h1 className="display text-[clamp(2.4rem,6vw,4rem)]">План скоро появится</h1>
        <p className="mt-5 text-[1.15rem] text-ink-2">Аккаунты включаются. Пока можно пройти тест и сохранить ссылку на маршрут.</p>
      </div>
    );
  }
  const session = await getSession();
  if (!session) redirect("/login?next=/plan");

  const [last] = await db.select().from(results).where(eq(results.userId, session.user.id)).orderBy(desc(results.createdAt)).limit(1);
  const items = await db.select().from(planItems).where(eq(planItems.userId, session.user.id)).orderBy(asc(planItems.dueDate), asc(planItems.createdAt));

  const now = new Date();
  const calendar: TimelineStop[] = upcomingEvents(now, 6).map((e) => ({
    kind: "calendar",
    id: `${e.session.id}-${e.kind}-${e.start.toISOString()}`,
    title: `${e.session.name} сессия: ${e.kind === "apply" ? "приём заявлений" : "тестирование"}`,
    detail: e.session.purpose,
    date: e.start.toISOString(),
    end: e.end.toISOString(),
    active: e.active,
  }));
  const mine: TimelineStop[] = items.map((i) => ({
    kind: "item",
    id: i.id,
    title: i.title,
    detail: i.detail ?? undefined,
    date: i.dueDate ? `${i.dueDate}T00:00:00+05:00` : null,
    done: i.done,
    source: i.source,
  }));

  const profile = last ? decodeProfile(last.code) : null;
  const top = profile ? matchLines(profile).slice(0, 3) : [];

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <h1 className="display text-[clamp(2.6rem,6vw,4.2rem)]">Мой план</h1>
        <p className="mt-4 text-[1.1rem] text-ink-2">{session.user.name}, здесь твои шаги и окна ЕНТ на одной оси времени.</p>

        <div className="mt-8 rounded-[var(--radius-plate)] bg-plate p-5">
          <h2 className="signage text-[1.05rem] text-ink-3">Мой маршрут</h2>
          {profile && last ? (
            <>
              <p className="mt-2 font-[700]">
                {SCALES[topScales(profile)[0]].name} + {SCALES[topScales(profile)[1]].name}
              </p>
              <ul className="mt-3 space-y-2">
                {top.map((m) => (
                  <li key={m.line} className="flex items-center gap-2">
                    <LineBullet id={m.line} size="sm" />
                    <span className="text-[0.98rem]">совпадение {m.fit}%</span>
                  </li>
                ))}
              </ul>
              <Link href={`/result?p=${last.code}`} className="signage mt-4 inline-flex items-center gap-1 text-[1.02rem] underline underline-offset-4">
                Открыть маршрут <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </>
          ) : (
            <>
              <p className="mt-2 text-ink-2">Пройди тест и нажми «Сохранить» на странице маршрута.</p>
              <ButtonLink href="/test" className="mt-4">
                Пройти тест
              </ButtonLink>
            </>
          )}
        </div>
        <SignOut />
      </div>

      <div className="lg:col-span-8">
        <PlanTimeline stops={[...calendar, ...mine]} nowIso={now.toISOString()} />
      </div>
    </div>
  );
}
