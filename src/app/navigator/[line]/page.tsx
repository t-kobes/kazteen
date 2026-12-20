import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calculator, Sparkles } from "lucide-react";
import { AccentFlood } from "@/components/metro/AccentFlood";
import { LineBullet } from "@/components/metro/LineBullet";
import { StripMap } from "@/components/metro/StripMap";
import { ButtonLink } from "@/components/ui/Button";
import { LINES, LINE_BY_ID, isLineId, type Line, type LineId } from "@/lib/ent/lines";
import { CHECKED_AT, KEY_RULES, SOURCES, THRESHOLDS, type ThresholdId } from "@/lib/ent/rules";

/** Все 13 страниц пререндерятся целиком: блокирующая навигация здесь дешевле скелета. */
export const instant = false;

export function generateStaticParams() {
  return LINES.map((l) => ({ line: l.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ line: string }> }): Promise<Metadata> {
  const { line } = await params;
  if (!isLineId(line)) return {};
  const l = LINE_BY_ID[line];
  return {
    title: `${l.name} — куда ведёт пара`,
    description: `Профильная пара ЕНТ «${l.name}»: направления, пороги, правила выбора. ${l.stations.map((s) => s.name).join(", ")}.`,
  };
}

function thresholdsFor(l: Line): ThresholdId[] {
  const ids: ThresholdId[] = ["other", "national"];
  const st = new Set(l.stations.map((s) => s.id));
  if (l.id === "bh") ids.push("health");
  if (l.id === "ip") ids.push("law");
  if (st.has("pedagogy")) ids.push("pedagogy");
  if (st.has("vet") || st.has("forest")) ids.push("agroNational");
  return ids;
}

export default async function LinePage({ params }: { params: Promise<{ line: string }> }) {
  const { line } = await params;
  if (!isLineId(line)) notFound();
  const l = LINE_BY_ID[line];
  const thresholds = THRESHOLDS.filter((t) => thresholdsFor(l).includes(t.id));
  const idx = LINES.findIndex((x) => x.id === l.id);
  const prev = LINES[(idx - 1 + LINES.length) % LINES.length];
  const next = LINES[(idx + 1) % LINES.length];
  const question = `Расскажи про пару «${l.name}»: куда с ней поступают и на что обратить внимание?`;

  return (
    <>
      <AccentFlood id={l.id} />
      <section style={{ background: l.color, color: l.onColor }}>
        <div className="mx-auto max-w-[1240px] px-5 pb-12 pt-10 md:px-8 md:pb-16 md:pt-14">
          <Link href="/navigator" className="signage text-[1.05rem] underline decoration-2 underline-offset-4">
            Схема пар
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <span className="rounded-full p-1.5" style={{ background: l.onColor }}>
              <LineBullet id={l.id} size="xl" />
            </span>
            <h1 className="display max-w-[18ch] text-[clamp(2.4rem,6vw,4.6rem)]">{l.name}</h1>
          </div>
          <p className="mt-6 max-w-[44rem] text-[1.2rem]">
            {l.subjects
              ? `Профильные предметы: ${l.subjects[0].toLowerCase()} и ${l.subjects[1].toLowerCase()}, по 40 заданий и до 50 баллов каждый.`
              : "Профильной пары нет: вместо неё творческие экзамены в вузе."}
            {l.note ? ` ${l.note}` : ""}
          </p>
        </div>
      </section>

      <section aria-labelledby="stations-title" className="mx-auto max-w-[1240px] px-5 pt-14 md:px-8">
        <h2 id="stations-title" className="text-[1.8rem] font-[800] tracking-[-0.01em]">
          Станции линии
        </h2>
        <StripMap line={l} />
      </section>

      <div className="mx-auto mt-16 max-w-[1240px] px-5 md:px-8">
      <div className="grid gap-x-12 gap-y-12 border-t-[3px] border-ink pt-10 md:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-10">
          {l.verified.length > 0 && (
            <div>
              <h2 className="signage text-[1.1rem] text-ink-3">Сверено с перечнем НЦТ</h2>
              <ul className="mt-3 space-y-2">
                {l.verified.map((v) => (
                  <li key={v.code} className="flex items-baseline gap-3 text-[1.15rem]">
                    <span className="signage tnum rounded-[4px] bg-ink px-2 py-0.5 text-white">{v.code}</span>
                    {v.name}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h2 className="signage text-[1.1rem] text-ink-3">Помни</h2>
            <ul className="mt-3 space-y-3">
              {KEY_RULES.slice(0, 2).map((r) => (
                <li key={r} className="text-[1.02rem]">{r}</li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          <h2 className="signage text-[1.1rem] text-ink-3">Минимальные пороги для этой линии</h2>
          <ul className="mt-3">
            {thresholds.map((t) => (
              <li key={t.id} className="flex items-baseline gap-4 border-b border-rule py-3">
                <span className="signage tnum w-12 text-[2rem] leading-none">{t.min}</span>
                <span>
                  <span className="block font-[700]">{t.label}</span>
                  <span className="text-[0.95rem] text-ink-3">{t.hint}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[0.95rem] text-ink-3">Порог — допуск к конкурсу. Проходной балл на грант обычно заметно выше и свой у каждого вуза.</p>
        </div>

        <div className="space-y-6 md:col-span-2 lg:col-span-1">
          <h2 className="signage text-[1.1rem] text-ink-3">Дальше</h2>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={`/mentor?q=${encodeURIComponent(question)}`}>
              <Sparkles className="h-5 w-5" aria-hidden="true" /> Спросить наставника
            </ButtonLink>
            <ButtonLink href={`/calculator?line=${l.id}`} variant="secondary">
              <Calculator className="h-5 w-5" aria-hidden="true" /> Посчитать баллы
            </ButtonLink>
          </div>
          <p className="text-[0.92rem] text-ink-3">
            Станции — по открытым источникам, сверено {CHECKED_AT.split("-").reverse().join(".")}. Точную пару для
            программы проверь на{" "}
            <a href={SOURCES.testcenter.url} target="_blank" rel="noopener" className="underline">
              testcenter.kz
            </a>
            .
          </p>
        </div>
      </div>
      </div>

      <nav aria-label="Соседние линии" className="mx-auto mt-20 flex max-w-[1240px] flex-wrap justify-between gap-4 border-t border-rule px-5 pt-6 md:px-8">
        <NeighbourLink id={prev.id} dir="prev" />
        <NeighbourLink id={next.id} dir="next" />
      </nav>
    </>
  );
}

function NeighbourLink({ id, dir }: { id: LineId; dir: "prev" | "next" }) {
  const l = LINE_BY_ID[id];
  return (
    <Link href={`/navigator/${id}`} className={`group flex items-center gap-3 ${dir === "next" ? "ml-auto flex-row-reverse text-right" : ""}`}>
      <LineBullet id={id} size="md" />
      <span>
        <span className="signage block text-[0.9rem] text-ink-3">{dir === "prev" ? "Предыдущая линия" : "Следующая линия"}</span>
        <span className="font-[700] group-hover:underline">{l.name}</span>
      </span>
    </Link>
  );
}
