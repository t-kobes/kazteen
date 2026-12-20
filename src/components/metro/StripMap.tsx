import Link from "next/link";
import { LINE_BY_ID, type Line } from "@/lib/ent/lines";
import { LineBullet } from "./LineBullet";

/**
 * Схема одной линии, как над дверью вагона: горизонтальная на широком экране,
 * вертикальная на телефоне. Пересадки — белые кольца с чёрным кантом.
 */
export function StripMap({ line }: { line: Line }) {
  const n = line.stations.length;
  const inset = n > 1 ? `${50 / n}%` : "0%";
  return (
    <>
      <ol className="relative mt-10 hidden md:grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        <span aria-hidden="true" className="absolute top-[13px] h-[8px] rounded-full" style={{ left: inset, right: inset, background: line.color }} />
        {line.stations.map((s) => {
          const hub = Boolean(s.interchange?.length);
          return (
            <li key={s.id} className="relative flex flex-col items-center px-2 text-center">
              <span
                aria-hidden="true"
                className={`relative z-10 rounded-full bg-white ${hub ? "h-[34px] w-[34px] border-[6px] border-ink" : "mt-[5px] h-[24px] w-[24px] border-[6px]"}`}
                style={hub ? undefined : { borderColor: line.color }}
              />
              <p className="mt-4 max-w-[14rem] text-[1.15rem] font-[700] leading-tight">{s.name}</p>
              {hub && <Transfers ids={s.interchange!} />}
            </li>
          );
        })}
      </ol>

      <ol className="relative mt-8 md:hidden">
        <span aria-hidden="true" className="absolute bottom-4 left-[13px] top-4 w-[8px] rounded-full" style={{ background: line.color }} />
        {line.stations.map((s) => {
          const hub = Boolean(s.interchange?.length);
          return (
            <li key={s.id} className="relative pb-7 pl-12">
              <span
                aria-hidden="true"
                className={`absolute rounded-full bg-white ${hub ? "left-0 top-0 h-[34px] w-[34px] border-[6px] border-ink" : "left-[5px] top-[5px] h-[24px] w-[24px] border-[6px]"}`}
                style={hub ? undefined : { borderColor: line.color }}
              />
              <p className="pt-1 text-[1.2rem] font-[700] leading-tight">{s.name}</p>
              {hub && <Transfers ids={s.interchange!} align="start" />}
            </li>
          );
        })}
      </ol>
    </>
  );
}

function Transfers({ ids, align = "center" }: { ids: NonNullable<Line["stations"][number]["interchange"]>; align?: "center" | "start" }) {
  return (
    <p className={`mt-2 flex flex-wrap items-center gap-1 text-[0.92rem] text-ink-3 ${align === "center" ? "justify-center" : ""}`}>
      <span className="mr-0.5">Пересадка:</span>
      {ids.map((o) => (
        <Link key={o} href={`/navigator/${o}`} aria-label={LINE_BY_ID[o].name} className="transition-transform hover:-translate-y-0.5">
          <LineBullet id={o} size="sm" />
        </Link>
      ))}
    </p>
  );
}
