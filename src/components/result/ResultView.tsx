"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, Check, Link2 } from "lucide-react";
import { Diagram } from "@/components/metro/Diagram";
import { LineBullet } from "@/components/metro/LineBullet";
import { StationPlate } from "@/components/metro/StationPlate";
import { ButtonLink } from "@/components/ui/Button";
import { AnalysisPanel } from "@/components/ai/AnalysisPanel";
import { SaveResult } from "./SaveResult";
import { LINE_BY_ID } from "@/lib/ent/lines";
import { matchLines } from "@/lib/riasec/match";
import { decodeProfile, topScales } from "@/lib/riasec/score";
import { SCALES, SCALE_ORDER } from "@/lib/riasec/scales";

export function ResultView() {
  const params = useSearchParams();
  const code = params.get("p");
  const profile = useMemo(() => decodeProfile(code), [code]);
  const matches = useMemo(() => (profile ? matchLines(profile) : []), [profile]);

  if (!profile || !code) {
    return (
      <div className="mx-auto max-w-[860px] px-5 py-20 md:px-8">
        <h1 className="display text-[clamp(2.4rem,6vw,4rem)]">Маршрут не найден</h1>
        <p className="mt-5 max-w-[38rem] text-[1.15rem] text-ink-2">
          Ссылка повреждена или неполная. Пройди тест — это пять минут, и результат сразу будет здесь.
        </p>
        <ButtonLink href="/test" className="mt-8">
          Пройти тест <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </ButtonLink>
      </div>
    );
  }

  const top = matches.slice(0, 3);
  const lead = topScales(profile, 2);

  return (
    <div className="mx-auto max-w-[1240px] px-5 pt-10 md:px-8 md:pt-14">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <StationPlate size="text-[clamp(2.3rem,4.8vw,3.9rem)]">Три линии, которые тебе подходят</StationPlate>
          <p className="mt-5 max-w-[36rem] text-[1.15rem] text-ink-2">
            Твой профиль: <strong className="font-[700] text-ink">{SCALES[lead[0]].name} + {SCALES[lead[1]].name}</strong>.
            Ниже пары, которые сильнее всего совпадают с твоими интересами. Нажми на линию, чтобы увидеть все станции.
          </p>

          <ol className="mt-10 space-y-3">
            {top.map((m, i) => {
              const line = LINE_BY_ID[m.line];
              return (
                <li key={m.line}>
                  <Link
                    href={`/navigator/${m.line}`}
                    className="group flex items-start gap-4 rounded-[var(--radius-plate)] bg-plate p-4 shadow-[0_1px_0_rgba(18,22,25,0.06)] transition-transform hover:-translate-y-0.5 md:p-5"
                  >
                    <LineBullet id={m.line} size="lg" />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                        <span className="text-[1.3rem] font-[800] leading-tight">
                          <span className="sr-only">{i + 1}. </span>
                          {line.name}
                        </span>
                        <span className="signage tnum text-[1.1rem] text-ink-3">совпадение {m.fit}%</span>
                      </span>
                      <span className="mt-1 block text-ink-2">
                        Тянет: {m.why.map((s) => SCALES[s].name).join(" и ")}. Станции:{" "}
                        {line.stations.slice(0, 3).map((s) => s.name).join(", ")}
                        {line.stations.length > 3 ? "…" : ""}
                      </span>
                    </span>
                    <ArrowRight className="mt-1 h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ol>
          <ShareRow code={code} />
        </div>

        <div className="lg:col-span-6">
          <Diagram lit={top.map((m) => m.line)} caption={false} label="Схема пар: подсвечены три линии, которые подходят профилю" />
        </div>
      </div>

      <AnalysisPanel code={code} profile={profile} matches={top} />

      <section aria-labelledby="drawing-title" className="mt-24">
        <h2 id="drawing-title" className="display text-[clamp(2rem,4.4vw,3.2rem)]">
          Рабочий чертёж
        </h2>
        <p className="mt-4 max-w-[46rem] text-[1.1rem] text-ink-2">
          Как получился ответ. Слева твои баллы по шести шкалам интересов. Справа совпадение с каждой
          линией: среднее твоих баллов по шкалам, важным для этой пары.
        </p>

        <div className="mt-10 grid gap-12 lg:grid-cols-2">
          <dl className="space-y-5">
            {SCALE_ORDER.map((s) => (
              <div key={s}>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="font-[700]">
                    {SCALES[s].name} <span className="font-normal text-ink-3">— {SCALES[s].about}</span>
                  </dt>
                  <dd className="signage tnum text-[1.2rem]">{profile[s]}</dd>
                </div>
                <div className="mt-2 h-2.5 rounded-full bg-mute/60" aria-hidden="true">
                  <div className="h-full rounded-full bg-ink" style={{ width: `${profile[s]}%` }} />
                </div>
              </div>
            ))}
          </dl>

          <table className="w-full text-left">
            <caption className="sr-only">Совпадение профиля с каждой линией</caption>
            <thead>
              <tr className="signage text-[0.9rem] text-ink-3">
                <th scope="col" className="pb-2 font-[700]">Линия</th>
                <th scope="col" className="pb-2 text-right font-[700]">Совпадение</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((m) => (
                <tr key={m.line} className="border-t border-rule">
                  <th scope="row" className="py-2.5 pr-4 font-normal">
                    <Link href={`/navigator/${m.line}`} className="flex items-center gap-2.5 hover:underline">
                      <LineBullet id={m.line} size="sm" />
                      {LINE_BY_ID[m.line].name}
                    </Link>
                  </th>
                  <td className="py-2.5">
                    <span className="flex items-center justify-end gap-3">
                      <span className="hidden h-2 w-28 rounded-full bg-mute/60 sm:block" aria-hidden="true">
                        <span className="block h-full rounded-full" style={{ width: `${m.fit}%`, background: LINE_BY_ID[m.line].color }} />
                      </span>
                      <span className="signage tnum w-10 text-right text-[1.1rem]">{m.fit}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function ShareRow({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    const url = `${window.location.origin}/result?p=${code}`;
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title: "Мой маршрут в KTC", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* пользователь закрыл окно «Поделиться» */
    }
  };
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
      <button type="button" onClick={copy} className="signage inline-flex items-center gap-2 text-[1.1rem] underline decoration-2 underline-offset-4">
        {copied ? <Check className="h-5 w-5" aria-hidden="true" /> : <Link2 className="h-5 w-5" aria-hidden="true" />}
        {copied ? "Ссылка скопирована" : "Поделиться маршрутом"}
      </button>
      <SaveResult code={code} />
      <Link href="/test" className="signage text-[1.1rem] text-ink-3 hover:text-ink">
        Пройти заново
      </Link>
    </div>
  );
}
