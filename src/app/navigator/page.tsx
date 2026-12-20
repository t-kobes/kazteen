import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Diagram } from "@/components/metro/Diagram";
import { LineBullet } from "@/components/metro/LineBullet";
import { StationPlate } from "@/components/metro/StationPlate";
import { ButtonLink } from "@/components/ui/Button";
import { LINES } from "@/lib/ent/lines";
import { KEY_RULES, SOURCES } from "@/lib/ent/rules";

export const metadata: Metadata = {
  title: "Схема профильных пар ЕНТ",
  description: "12 профильных пар ЕНТ и творческий экзамен: какие направления открывает каждая пара. Сверено с перечнем НЦТ.",
};

export default function NavigatorPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 pt-10 md:px-8 md:pt-14">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <StationPlate size="text-[clamp(2.3rem,4.6vw,3.8rem)]">Схема профильных пар</StationPlate>
          <p className="mt-6 max-w-[34rem] text-[1.15rem] text-ink-2">
            Каждая пара — это линия. Станции на ней — направления, куда она ведёт. Кружки с обводкой —
            пересадки: туда можно попасть и с других линий. Выбирай линию от станции, а не наоборот.
          </p>
          <ul className="mt-8 space-y-3">
            {KEY_RULES.slice(0, 3).map((r) => (
              <li key={r} className="border-t-[3px] border-ink pt-3 text-[1.02rem]">
                {r}
              </li>
            ))}
          </ul>
          <ButtonLink href="/test" className="mt-8">
            Найти свою линию <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </ButtonLink>
        </div>
        <div className="lg:col-span-7">
          <Diagram />
        </div>
      </div>

      <section aria-labelledby="all-lines" className="mt-24">
        <h2 id="all-lines" className="display text-[clamp(2rem,4.4vw,3.2rem)]">
          Все линии
        </h2>
        <ul className="mt-8 border-t-[3px] border-ink">
          {LINES.map((l) => (
            <li key={l.id} className="border-b border-rule">
              <Link href={`/navigator/${l.id}`} className="group grid items-start gap-3 py-5 md:grid-cols-12 md:gap-6">
                <span className="flex items-center gap-3 md:col-span-5">
                  <LineBullet id={l.id} size="lg" />
                  <span className="text-[1.3rem] font-[800] leading-tight group-hover:underline">{l.name}</span>
                </span>
                <span className="text-ink-2 md:col-span-6">{l.stations.map((s) => s.name).join(" · ")}</span>
                <ArrowRight className="hidden h-6 w-6 justify-self-end transition-transform group-hover:translate-x-1 md:col-span-1 md:block" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-[44rem] text-[0.95rem] text-ink-3">
          Станции — ориентир по открытым источникам ({" "}
          <a href={SOURCES.pairsGuide.url} target="_blank" rel="noopener" className="underline">EduTest</a>,{" "}
          <a href={SOURCES.pairsTable.url} target="_blank" rel="noopener" className="underline">BilimCalc</a>
          ). Коды групп программ указаны только там, где мы сверили их с перечнем НЦТ. Точную пару для
          своей программы проверь на{" "}
          <a href={SOURCES.testcenter.url} target="_blank" rel="noopener" className="underline">testcenter.kz</a>.
        </p>
      </section>
    </div>
  );
}
